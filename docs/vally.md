# Vally: the eval runner behind this demo

[Vally](https://microsoft.github.io/vally/) is the open-source eval runner that
GitHub Copilot Evals uses to run `eval.yaml` files. When you choose `/eval run`
or **Review & run** in the Evals Canvas, the Evals plugin hands the eval to
Vally. You can also run Vally yourself from a terminal, which is how the
dashboard screenshots in the [README](../README.md) were taken.

| | Copilot Evals | Vally |
|---|---|---|
| What it is | Plugin for the Copilot app, Copilot CLI and VS Code | Command-line eval runner (`@microsoft/vally-cli`) |
| You use it for | Creating, reviewing, running and comparing evals in Copilot | Running evals and browsing results from a terminal or CI |
| Results | Saved in `.copilot/evals/results`, shown in the Evals Canvas **Results** tab | Saved in its output folder, shown with `vally serve` |

## Concepts

Every Vally run follows one pipeline
([How it works](https://microsoft.github.io/vally/concepts/how-it-works/)):

```text
Stimulus  →  Executor  →  Trajectory  →  Graders  →  Verdict
```

Here is how each part maps to [`evals/onboarding/eval.yaml`](../evals/onboarding/eval.yaml):

| Concept | Meaning | In this demo |
|---|---|---|
| **Eval** | One `eval.yaml` file with its settings and stimuli | `onboarding-docs` |
| **Agent environment** | Files staged into a disposable workspace before the run | `CONTRIBUTING.md`, `package.json`, `package-lock.json`, `scripts/`, `src/`, `test/` and the `new-hire` agent |
| **Stimulus** | One test case: the prompt plus the graders that check it | `follow-onboarding`: "Delegate to the new-hire agent to set up the project and run the tests by following CONTRIBUTING.md." |
| **Executor** | Runs the agent and records what it does | `copilot-sdk`, which runs Copilot with the custom agent. This is why Copilot CLI must be installed |
| **Trajectory** | The full record of the run: messages, tool calls and token use | Saved as `events.jsonl` and `results.jsonl` |
| **Graders** | Checks that score the trajectory or workspace | `used-new-hire` and `ran-tests` (`tool-calls`), `tests-pass` (`run-command`), `followed-docs` (`prompt`, an LLM judge using the `rubric`) |
| **Verdict** | Pass or fail | Every grader is must-pass by default, so all four must pass |

Two settings in `defaults` matter for the demo: `runs: 1` (one trial per
stimulus) and `timeout: 5m`. The `tool-calls` and `run-command` graders are
deterministic. The `prompt` grader asks a model to judge, so its result can vary
between runs.

## Run the demo with Vally

You need Node.js 24 or later, Git, GitHub Copilot CLI and a Copilot
subscription.

1. Install the CLI and check it
   ([Install](https://microsoft.github.io/vally/get-started/install/)):

   ```sh
   npm install -g @microsoft/vally-cli
   vally --version
   ```

2. Authenticate as described in
   [Runtime Setup](https://microsoft.github.io/vally/get-started/runtime-setup/).
   For example, set `COPILOT_GITHUB_TOKEN` in the current shell to a token with
   Copilot Requests access. Do not commit the token.
3. From the repository root, run the eval once for each demo step (baseline,
   drift and repair):

   ```sh
   vally eval --eval-spec evals/onboarding/eval.yaml --workers 1 --max-retries 0
   ```

   Each run makes model calls and uses Copilot requests. Results are saved
   under `vally-results/`, which Git ignores. Each run gets its own timestamped
   folder with:
   - `eval-results.md`: a readable summary with each grader's result;
   - `results.jsonl`: the trajectory and grader details;
   - `.../follow-onboarding/default-model/0/events.jsonl`: the agent's event
     trace.

## Browse and compare results

Import each run folder into one history database, then start the dashboard:

```sh
vally ingest vally-results/<run-folder> --store vally-results/history.db
vally serve --store vally-results/history.db
```

Open `http://127.0.0.1:3200/`:

- Select a run at the top and expand its outcome with ▾ to see each grader and
  its evidence.
- Under **Model comparison**, select two runs and choose **Compare Selected**
  to compare pass rate, duration, turns, tool calls and tokens.

Press Ctrl+C to stop the dashboard.

## Learn more

- [Vally documentation](https://microsoft.github.io/vally/)
- [Prompt (LLM judge) grader reference](https://microsoft.github.io/vally/reference/graders/prompt/)
- [GitHub Copilot Evals](https://github.com/github/evals)
