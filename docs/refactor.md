# Refactor

Shared actions live in `tests/signup.ts`. Specs still own the scenario, the clicks that submit or change email, and every assertion.

## Extracted

| Method | What it does | Used by |
| --- | --- | --- |
| `validPassword` | The shared 12-character password const | T02, T04, T06, T07, T08, T09, T10 |
| `uniqueNickname()` | `T` plus the last six digits of `Date.now()` | T02, T03, T06, T07, T08, T09, T10 |
| `openSignup(page)` | Opens `/signup/autoswitchpt` and expects the heading "Create your account" | T01–T10 |
| `fillAccount(page, account)` | Fills email, password, and nickname, then selects Alabama. Does not click Create account | T02–T04, T06–T10 |
| `verificationCodeBox(page, index)` | Locator for `Input verification code ${index}` | T06, T07, T08 |
| `enterVerificationCode(page, code)` | Fills one digit into each of the six boxes | T07, T09 |
| `verificationMessage(token)` | Polls mail.tm until the first message text exists and returns that text | T09 |

Types in that file: the `fillAccount` account object, `Locator` for a code box, and `MailList` / `MailBody` for the mail.tm JSON.

## Readability

Each spec now reads as the scenario, then the actions, then the assertions. Repeated field fills, the Alabama selection, the code-box names, and the mail.tm poll are no longer copied. T09 no longer uses `page.waitForTimeout`; the inbox wait is `expect.poll` with a 30 second timeout.

T05 still expects country sizes `{ width: 167, height: 55 }` for United States and `{ width: 335, height: 55 }` for France. Those reads use `expect.poll` so a layout update is not missed. A single read of the same control sometimes still showed the previous width. The expected sizes are unchanged.

T02–T04 still record `page.url()` before clicking Create account and assert that URL afterward.

## Left as-is

`countrySize` and `chooseCountry` stay in `tests/t05-country-state-list.spec.ts`. Only that test uses them. Creating the mail.tm account and token stays in T09. The resend response check stays in T08. The change-email fields and the success-screen branch stay in their specs. No new dependencies. No class. Expected messages, URLs, sizes, and counts are the same, and no assertion was removed.
