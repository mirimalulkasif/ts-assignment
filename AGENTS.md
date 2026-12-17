Requirements:
- 10 tests covering the signup flow: registration and email verification of https://app.canary.talkspace.com/signup/autoswitchpt
- T10 uses mail.tm:
  1. Call the Mail.tm API to create a temporary email address.
  2. Register on https://app.canary.talkspace.com/signup/autoswitchpt with that address.
  3. Wait for the confirmation email.
  4. Retrieve the email through the Mail.tm API.
  5. Extract the confirmation code with a regular expression.
  6. Enter the code in Playwright into the six digit boxes.
  7. Verify successful registration.

Technical details:
- Playwright with TypeScript
- Popular libraries

Strategy:
- Write a thorough test plan to docs/TESTPLAN.md before any test code, and wait for approval.
- Implement tests one by one. Do not start a new test until the user explicitly says to.

Coding standards:
- Latest library versions and idiomatic approaches as of today (Dec 17, 2026).
- Keep it simple. Never over-engineer. Always simplify. No unnecessary defensive programming.
- Be concise. Keep README minimal. No emojis ever.
- When hitting issues, identify the root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.

Working documentation:
- All planning and execution documents live in docs/.
- Review docs/TESTPLAN.md before proceeding.
