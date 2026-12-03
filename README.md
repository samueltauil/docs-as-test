# Your onboarding docs can have regression tests

This demo uses [GitHub Copilot Evals](https://github.com/github/evals) to test
whether a new contributor can set up a small Node.js project using only its
onboarding instructions. The eval is authored for this demo; Evals is not an
automatic documentation-auditing feature.

## What is here

- `CONTRIBUTING.md` is the onboarding guide under test.
- `package.json`, `scripts/`, `src/`, and `test/` make a small Welcome Board.
- `.github/agents/new-hire.agent.md` tells the agent to follow the guide
  literally and stop rather than guess.
- `evals/onboarding/eval.yaml` stages those files in a disposable workspace and
  defines the task and checks.

## How Evals fits together

[GitHub Copilot Evals](https://github.com/github/evals) is a plugin. You use it
from a Copilot host, and it runs evals with a local runner:

| Part | What it is | Needed for this demo |
|---|---|---|
| Copilot host | Where you work with Evals: the **GitHub Copilot app** or **Copilot CLI** (VS Code also works) | One of them |
| `/eval` commands | Slash commands such as `/eval run` and `/eval compare` | Yes, in the app or CLI |
| Evals Canvas | The plugin's visual side panel for browsing evals and reading saved results. The Canvas screenshots below come from it | Optional |
| GitHub Copilot CLI 1.0.85 or later | Runs the `new-hire` custom agent during an eval, even when you start the run from the app | Yes |
| Vally CLI (`@microsoft/vally-cli` 0.21.0 or later) | The eval runner that executes `eval.yaml` | Yes |
| Node.js 24 or later and Git | Run the plugin and runner and isolate each run | Yes |

So you do not have to work in a terminal, but Copilot CLI and the runner must
be installed. The Vally dashboard screenshots come from the runner's own
`vally serve` view; see [Run from a terminal](#run-from-a-terminal).

## Prepare

1. Install Node.js 24 or later, Git, and GitHub Copilot CLI; sign in to Copilot.
2. Install the [Copilot Evals plugin](https://github.com/github/evals#install)
   in the host you want to use:
   - **Copilot app:** open **Customize**, add the `github/evals` marketplace,
     and install the Evals plugin.
   - **Copilot CLI:**

     ```sh
     copilot plugin marketplace add github/evals
     copilot plugin install eval@github-copilot-evals
     ```

3. Open this folder in the app or CLI and trust it if prompted. In Copilot CLI,
   the `/eval` commands and Evals Canvas need experimental mode: enter
   `/settings experimental on` in the conversation.
4. If the runner is missing, open the Evals Canvas and choose **Settings >
   Advanced > Install eval runner**.

In the Evals Canvas, open **Evals > onboarding-docs** to see the eval's agent
task, run settings and four checks:

![Evals Canvas overview of the onboarding-docs eval: the follow-onboarding stimulus with 1 instruction and 4 checks, the staged files and the execution defaults](docs/images/evals-overview.png)

Its **Diagram** tab shows how the run fits together. The agent gets the staged
files and one instruction, its conversation is recorded, and the four checks
(`used-new-hire`, `ran-tests`, `tests-pass` and `followed-docs`) must all pass.

![Evals Canvas diagram of the onboarding-docs eval: agent inputs, settings and instruction on the left; the four checks and the pass rule on the right](docs/images/evals-diagram.png)

## Run the demo

1. **Baseline.** In the Copilot app or CLI, enter `/eval run` and select
   `evals/onboarding/eval.yaml`. Review the disclosed commands, grader effects,
   and costs before approving. Inspect the saved report and trace. The expected
   result is a passing run.

   Recorded baseline in the Vally dashboard: all four graders pass.

   ![Vally dashboard outcome for the baseline run: follow-onboarding passes, with used-new-hire, ran-tests, tests-pass and followed-docs all passing](docs/images/vally-baseline.png)

2. **Introduce drift.** In `package.json`, rename the script key `db:setup` to
   `db:seed`; leave its value and `CONTRIBUTING.md` unchanged. Run the same
   eval again. The documented `npm run db:setup` should fail. Inspect the failure
   and the trace: the agent should stop instead of inventing a repair.

   Recorded drift in the Vally dashboard: the agent still delegates to
   `new-hire`, but `ran-tests`, `tests-pass` and `followed-docs` fail.

   ![Vally dashboard outcome for the drift run: follow-onboarding fails; used-new-hire passes while ran-tests, tests-pass and followed-docs fail](docs/images/vally-drift.png)

   The grader evidence explains each failure: `npm test` was never run, the
   project tests fail, and the judge noted that the agent suggested an
   alternative command.

   ![Vally grader breakdown for the drift run, with the evidence for the failed run-command, prompt and tool-calls graders](docs/images/vally-drift-evidence.png)

3. **Fix the guide.** In `CONTRIBUTING.md`, change `npm run db:setup` to
   `npm run db:seed`. Do not change the agent, eval, or project scripts. Run
   the eval again, then use `/eval compare` to compare the saved drifted and
   repaired runs.

   Recorded repair in the Vally dashboard: all four graders pass again after
   changing only the guide.

   ![Vally dashboard outcome for the repair run: follow-onboarding passes with all four graders passing](docs/images/vally-repair.png)

   The dashboard comparison of the repair run (`15-15-41`) with the drift run
   (`15-14-45`) shows the pass rate moving between 0% and 100%.

   ![Vally dashboard comparison of the repair and drift runs: 100% against 0% pass rate, with duration, turns, tools and token deltas](docs/images/vally-compare.png)

4. **Reset for another demo.** Rename `db:seed` back to `db:setup` in both
   `package.json` and `CONTRIBUTING.md`.

The runner stages the current contents of the listed files for each run, so
the drift and fix are visible without changing the eval itself. Keep the same
model and runtime settings for a meaningful comparison.

The Evals Canvas screenshots show this repository's eval as the Canvas lists
it. The dashboard screenshots come from one recorded terminal run of each step,
using the default agent model (`claude-sonnet-5.5` at the time) and viewed
with `vally serve` as described in [Run from a terminal](#run-from-a-terminal).
Your model, timing and wording can differ. In the drift run, the agent ran
only the documented commands and stopped at the failure. The LLM judge still
failed `followed-docs`, because the agent's report suggested `db:seed` as the
likely intended command. Expect that check to vary between runs and models.

### Run from a terminal

Use this path when the Evals panel cannot start a run, or when you want to
script the demo. It uses the [Vally CLI](https://microsoft.github.io/vally/get-started/install/),
which runs the same `eval.yaml`.

1. Install the CLI with `npm install -g @microsoft/vally-cli`, then check it
   with `vally --version`.
2. Authenticate as described in
   [Runtime Setup](https://microsoft.github.io/vally/get-started/runtime-setup/).
   For example, set `COPILOT_GITHUB_TOKEN` in the current shell to a token with
   Copilot Requests access. Do not commit the token.
3. From the repository root, run each demo step with:

   ```sh
   vally eval --eval-spec evals/onboarding/eval.yaml --workers 1 --max-retries 0
   ```

   Results are saved under `vally-results/`, which Git ignores. Each run gets
   its own timestamped folder with `eval-results.md`, `results.jsonl` and the
   agent's `events.jsonl` trace.
4. To browse and compare the runs in the Vally dashboard, import each run
   folder into one history database, then start the dashboard:

   ```sh
   vally ingest vally-results/<run-folder> --store vally-results/history.db
   vally serve --store vally-results/history.db
   ```

   Open `http://127.0.0.1:3200/`. Select a run at the top, expand its outcome
   with ▾ to see each grader, and use **Model comparison > Compare Selected**
   to compare two runs. Press Ctrl+C to stop the dashboard.

## Reading the results

The eval checks that Copilot delegates to `new-hire`, that the subagent
attempts `npm test`, and that the tests pass in the resulting workspace. An
LLM judge reviews the trace and workspace against the documentation-following
rubric. The judge is not deterministic, and the instructions are not a
security boundary: inspect the trace, especially if delegation or a check fails.
One passing run does not prove all onboarding paths work.

Runs execute commands and use Copilot credits. They save local traces and
reports under `.copilot/evals/results`; review these before sharing. The
project's `.gitignore` excludes generated data, results, and `context/`.

Sources: [Copilot Evals](https://github.com/github/evals),
[Vally eval specs](https://microsoft.github.io/vally/reference/eval-spec/),
and [custom agent configuration](https://docs.github.com/en/copilot/reference/custom-agents-configuration).
