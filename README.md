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

## Prepare

1. Install Node.js 24 or later, Git, and GitHub Copilot CLI; sign in to Copilot.
2. Install the [Copilot Evals plugin](https://github.com/github/evals#install)
   in the Copilot app or CLI. In the app, open **Customize**, add the
   `github/evals` marketplace, and install the Evals plugin. In the CLI:

   ```sh
   copilot plugin marketplace add github/evals
   copilot plugin install eval@github-copilot-evals
   ```

3. Open this folder in the app or CLI and trust it if prompted. For CLI slash
   commands, enable experimental mode inside the conversation with
   `/settings experimental on`. Use the Evals Canvas **Settings > Advanced >
   Install eval runner** if the runner is missing.

## Run the demo

1. **Baseline.** In Copilot, enter `/eval run` and select
   `evals/onboarding/eval.yaml`. Review the disclosed commands, grader effects,
   and costs before approving. Inspect the saved report and trace. The expected
   result is a passing run.
2. **Introduce drift.** In `package.json`, rename the script key `db:setup` to
   `db:seed`; leave its value and `CONTRIBUTING.md` unchanged. Run the same
   eval again. The documented `npm run db:setup` should fail. Inspect the failure
   and the trace: the agent should stop instead of inventing a repair.
3. **Fix the guide.** In `CONTRIBUTING.md`, change `npm run db:setup` to
   `npm run db:seed`. Do not change the agent, eval, or project scripts. Run
   the eval again, then use `/eval compare` to compare the saved drifted and
   repaired runs.
4. **Reset for another demo.** Rename `db:seed` back to `db:setup` in both
   `package.json` and `CONTRIBUTING.md`.

The runner stages the current contents of the listed files for each run, so
the drift and fix are visible without changing the eval itself. Keep the same
model and runtime settings for a meaningful comparison.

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
