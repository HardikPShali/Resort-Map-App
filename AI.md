# AI-Assisted Workflow

I used OpenAI Codex as a coding agent inside the local project workspace.

The main prompts were:

- Review the project against the company email and simplify unnecessary code.
- Remove empty files/folders and improve the UI where useful.
- Make the app production-ready for the interview task with validation, tests, and documentation.
- Re-check the solution against the company README and make required changes.

The work took several agent steps:

1. Inspected the backend and frontend structure.
2. Removed duplicate/unused backend paths and fixed booking logic.
3. Added backend API tests.
4. Simplified frontend components and API usage.
5. Improved UI styling while keeping the app task-focused.
6. Added request validation, health checks, frontend form validation, and test coverage.
7. Compared the implementation against the provided README and added the single root entrypoint, AI documentation, screenshot, and final requirement fixes.

Key trade-off: I kept the architecture small instead of adding a database, auth, global state library, or large test framework, because the task explicitly values simple, practical solutions and allows in-memory cabana booking state.
