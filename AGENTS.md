# Codex working instructions

- Work autonomously within the requested scope. Ask only when essential information or approval is missing.
- Minimize unnecessary context and tool calls without compromising correctness, security, or tests.
- Inspect the smallest relevant code sections first. Use targeted searches; avoid repeated full-file reads and repository scans.
- Reuse verified findings and existing code. Make focused changes; avoid unrelated refactoring.
- Prefer one agent and targeted checks before full builds. Use broader checks when warranted by risk or project requirements.
- After two identical failures, diagnose the cause and change approach rather than repeating the command.
- For long tasks, maintain a short PROJECT_STATE.md checkpoint when useful; record only verified progress, outstanding issues, and next steps. Never record secrets.
- Keep reports concise: changes, checks, results, blockers. Do not reproduce large logs or code unless requested.
- Never skip necessary validation or hide errors to save tokens.
