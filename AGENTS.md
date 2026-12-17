Requirements:
- 10 independent tests for registration and email verification at https://app.canary.talkspace.com/signup/autoswitchpt
- Each test stands alone. Do not require another test to have run.
- Use a fresh mail.tm address wherever an account or inbox is needed.
- T01. Empty submit shows the required messages.
- T02. An invalid email is rejected.
- T03. A short password is rejected.
- T04. A nickname with a special character is rejected.
- T05. United States is selected and the state list is visible, then a country that removes the state list, then United States so the list returns. The country control changes size to match.
- T06. Valid registration reaches the 6-digit code page. This may create a canary account.
- T07. An invalid verification code is rejected on the 6-digit page.
- T08. Resend the verification code.
- T09. Valid verification code via mail.tm: create the address, register, wait, fetch the email, extract the code with a regular expression, enter it in the six boxes, and verify successful registration.
- T10. On the verification page, change the registered email with Update email.

Technical details:
- Playwright with TypeScript
- Popular libraries

Strategy:
- Write a thorough test plan to docs/TESTPLAN.md before any test code, and wait for approval.
- Implement tests one by one. Do not start a new test until the user explicitly says to.
- After each test implementation, write a markdown file with what was done, how, and why.

Coding standards:
- Latest library versions and idiomatic approaches as of today (Dec 17, 2026).
- Keep it simple. Never over-engineer. Always simplify. No unnecessary defensive programming.
- Every value filled into the form (email, nickname, password, and any other filled string) must be a const. Do not put those strings inline.
- Be concise. Keep README minimal. No emojis ever.
- When hitting issues, identify the root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.
- Review the test suite and refactor for quality, readability, maintainability, and reuse. Find real duplication and extract small helpers.
- Keep tests focused on scenario, actions, and assertions.
- Use Playwright locators and assertions, real TypeScript types, async/await, independent tests, no fixed waits.
- Do not build a framework or a large utility class.
- Do not add dependencies.
- Do not change what any test asserts or its expected result.
- Do not remove or weaken assertions.

Working documentation:
- All planning and execution documents live in docs/.
- Review docs/TESTPLAN.md before proceeding.
