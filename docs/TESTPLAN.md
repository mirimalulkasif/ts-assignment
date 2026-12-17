# Signup test plan

10 independent Playwright tests for registration and email verification at:

https://app.canary.talkspace.com/signup/autoswitchpt

T01 through T10 are implemented. Do not start another test until asked.

Each test starts from a fresh browser context. None reads data or state left by another test. T06, T07, T08, and T10 use a unique plain `example.com` address because a live submit was accepted. A test that needs an inbox creates a new mail.tm address and uses only that address. `mailinator.com`, `mailiantor.com`, and `talkspace.m8r.co` stay unused.

## Decisions still open

1. Approve this list, including the assertions marked unknown.
2. Say whether T06, T07, T08, T09, and T10 may create a canary account. Each of them registers.
3. A valid code was seen to reach either `/home` or the meet-your-provider page. The change-email control on the verification page was seen. France removes the state list. That was seen.

## What was seen

On 17 Dec 2026 the signup URL rendered a create-account form in headless Chromium. Nothing was submitted. The URL stayed the same. The title was "Talkspace". The form is client-rendered; wait for the heading "Create your account".

Visible fields:

- Email, `input type=email name=email`, placeholder "Email"
- Password, `input type=password name=password`, placeholder "Enter password"
- Nickname, `input type=text name=nickname`, placeholder "Enter nickname"
- Country, a custom searchable control, displayed value "United States"
- State, a custom select, placeholder "State". The open list began Alabama, Alaska, Arizona, Arkansas. The rest was not copied.
- Submit button "Create account"

Empty Email, Password, and Nickname showed no inline error on blur. The first screen has no verification code and no second step. The user later confirmed that a successful registration continues to 6 digit boxes waiting for the code. That page is code entry, not a link. Its URL, heading, and box markup were not captured.

The client bundle for that page (`/static/js/index.112c32a86b.js`) contains the validation sentences below. T01 submitted the empty form and the four required sentences matched the page. If a run shows different text, stop and correct this plan from the DOM.

- Empty email: "Please enter an email." Confirmed by T01.
- Invalid email `not-an-email`: the input is `type=email`, so the browser blocks submit before the app message. Chromium reports `Please include an '@' in the email address. 'not-an-email' is missing an '@'.` on the input's `validationMessage`. Confirmed by T02. That text is not a DOM node.
- Empty password: "Please enter a password."
- Password shorter than 8 characters: "Password must be at least 8 characters." Confirmed by T03 with password `short1`. "Please enter a password." was not the sentence shown.
- Empty nickname: "Please enter a nickname."
- Nickname characters outside letters and digits: "Can't contain special characters or spaces." Confirmed by T04 with nickname `Ab!`.
- United States with no state: "Please select a state." Confirmed by the T01 empty submit.

Screenshots of the first screen, the empty blur, and the open state list:

- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/first-screen.png`
- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/after-blur.png`
- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/state-dropdown-open.png`

## Unknowns

None of the ten tests still depend on an unseen screen.

## Shared data

- Password, when it must be valid: 12 characters, letters and digits, different from the email and the nickname. In test code, every filled value (email, nickname, password, and any other filled string) is a const. Do not pass the string to fill().
- Short password: `short1` (7 characters).
- Nickname, when it must be valid: 2 to 10 letters and digits, first character a letter, unique per run.
- Nickname with a special character: `Ab!` (no space).
- Invalid email: `not-an-email`.
- Invalid code: `000000`. This is a well-formed wrong code, not a code read from email. The page shows "Error validating OTP". Confirmed by T07.
- State, when United States is submitted: Alabama, because it was visible in the open list.
- T06 email: `t06` plus the current time at `example.com`. A live submit was accepted. T06 does not call mail.tm.
- T07 email: `t07` plus the current time at `example.com`. A live submit was accepted. T07 does not call mail.tm.
- T08 email: `t08` plus the current time at `example.com`. A live submit was accepted. T08 does not call mail.tm.
- T10 emails: `t10` plus the current time at `example.com`, and a second `t10b` address at `example.com`. A live change was accepted. T10 does not call mail.tm.
- mail.tm: one new address per test that needs an inbox. T09 is that test.

## Tests

Locators use the accessible name. `name=email`, `name=password`, and `name=nickname` are the fallback for those inputs.

### T01. Empty submit shows the required messages

Open the URL. Leave Email, Password, Nickname, and State untouched. Leave Country as "United States". Click "Create account".

Assert the URL is unchanged and the page shows:

- Please enter an email.
- Please enter a password.
- Please enter a nickname.
- Please select a state.

No account is created. No mail.tm address is required. If the sentences differ, record the DOM text and stop.

### T02. An invalid email is rejected

Fill Password, Nickname, and State with valid shared data. Leave Country as "United States". Set Email to `not-an-email`. Submit.

Assert the URL is unchanged. The live message is the browser constraint message `Please include an '@' in the email address. 'not-an-email' is missing an '@'.`, read from the email input's `validationMessage`. The app sentence "Please enter an email." is not shown for this value. No mail.tm address is required.

### T03. A short password is rejected

Fill Email with `t03@example.com`. Fill Nickname and State with valid shared data, and Password with `short1`. Leave Country as "United States". Submit. No mail.tm address is required.

Assert the URL is unchanged and "Password must be at least 8 characters." is visible. Confirmed on the live page for `short1`. "Please enter a password." was not the sentence shown.

### T04. A nickname with a special character is rejected

Fill Email with `t04@example.com`. Fill Password and State with valid shared data, and Nickname with `Ab!`. Leave Country as "United States". Submit. No mail.tm address is required.

Assert the URL is unchanged and "Can't contain special characters or spaces." is visible. Confirmed on the live page for `Ab!`. The sample contains `!` and no space.

### T05. The state list follows the country, and the country control changes size

Open the URL. Do not submit.

1. Verify United States is selected and the state list is visible.
2. Choose France. France removes the state list.
3. Choose United States again and assert the state list is visible again.

Assert:

- United States is selected and the state list is visible at step 1, including Alabama.
- The State textbox is absent after France is selected.
- The state list is visible again after step 3, including Alabama.
- The country control is 167 by 55 pixels while United States is selected and 335 by 55 pixels while France is selected.

France was the country seen to remove the list. The control is the element `data-qa="countryDropdown"`. The selected-value node inside it has a height of 0, so the visible box is the dropdown. Its width grows to the full row when the State field is gone and returns to 167 when United States is selected again. The State field is `data-qa="stateDropdown"`. Do not add a step that picks another country where the state list stays visible. Do not submit.

### T06. Valid registration reaches the 6-digit code page

This may create a canary account. A live submit did.

Fill Email with `t06` plus the current time at `example.com`. Fill Password and Nickname with valid shared data, leave Country as "United States", choose Alabama, and submit. Do not call mail.tm. A live submit with that address shape was accepted.

Assert:

- The required-field and rejection sentences from T01 through T04 are not visible
- The URL path is `/email-verification/otp`. The query keys are `email` (the address just submitted), `token`, `firstName` (`null`), and `otpToken`. Do not store the token values.
- There is no heading. The page shows "Before matching with a provider, verify your email" and "We sent a one-time code to" plus the submitted address.
- Six boxes are waiting for a code. Each is `input type=tel`, `inputmode=numeric`, `maxlength=6`, `autocomplete=one-time-code`, `data-qa=verificationCodeInput0` through `verificationCodeInput5`, with accessible names "Input verification code 1" through "Input verification code 6".
- The page does not ask the user to open a verification link

Do not read an inbox and do not enter a code. The page also shows "Resend code" and "Typo in your email? Update email". T06 does not use those controls. If the form stays up with a server message, record that message and stop. That is not a pass.

### T07. An invalid verification code is rejected

This test registers on its own. It does not use the account from T06. A live run created a canary account.

Fill Email with `t07` plus the current time at `example.com`. Fill Password and Nickname with valid shared data, leave Country as "United States", choose Alabama, and submit. Do not call mail.tm. A live submit with that address shape was accepted.

On the six boxes, enter `000000`, one `0` in each box. Do not read an inbox.

Assert:

- The URL path stays `/email-verification/otp`
- The six boxes are still the current step
- The page shows "Error validating OTP"

Confirmed on the live page. The code is not accepted.

### T08. Resend the verification code

This test registers on its own. A live run created a canary account.

Fill Email with `t08` plus the current time at `example.com`. Fill Password and Nickname with valid shared data, leave Country as "United States", choose Alabama, and submit. Do not call mail.tm. A live submit with that address shape was accepted. Do not enter a code.

The resend control is a button whose visible text is "Resend code" (`data-qa="otpEmailVerificationResendCodeButton"`). Click it.

Assert:

- The URL path stays `/email-verification/otp`
- The six boxes are still the current step
- The button still shows "Resend code"
- The browser sends `POST /v2/auth/email-verification/otp/resend` and the response status is 200, with a new `otpToken` in the JSON body

The visible page does not add a sentence after the click. There is no inbox to read, because the address is `example.com`. The resend is that POST, not a mail.tm message.

### T09. A valid mail.tm code completes registration

This test registers on its own. A live run created a canary account.

1. Call the Mail.tm API to create a temporary email address.
2. Register on https://app.canary.talkspace.com/signup/autoswitchpt with that address, using a valid password, a valid nickname, United States, and Alabama.
3. Wait for the confirmation email.
4. Retrieve the email through the Mail.tm API.
5. Extract the confirmation code with a regular expression.
6. Enter the code in Playwright into the six digit boxes.
7. Verify successful registration.

The live message subject is "Verify your email address". The text says "This code will expire after 10 minutes." and then the code on its own line. The expression is `/This code will expire after 10 minutes\.\s+(\d{6})/`. The message also contains a verification link. This test uses the code, not the link. Do not store the link token.

After the code is accepted, `POST /v2/auth/email-verification/otp` returns 200. The browser passes `/login`, `/2fa/reminder`, `/login-success`, `/home`, and `/after-login`. Two screens were then seen. One is `/home`, with the labels Home, Sessions, Messages, Journey, Help, and Account. The other is `/room/<id>/onboarding/meet-your-provider`, which shows "We're thrilled to introduce you to your provider", the provider AutoSwitchPT, and the buttons Profile, Availability, and Close. Either screen means the code was accepted.

### T10. Change the registered email on the verification page

This test registers on its own. It does not use the account from T09. A live run created a canary account. It does not enter a code and does not call mail.tm.

Fill Email with `t10` plus the current time at `example.com`. Fill Password and Nickname with valid shared data, leave Country as "United States", choose Alabama, and submit.

On the six-digit page, the control is the button "Update email". Click it.

The page is `/email-verification/change-email`. There is no heading. It shows "Change email", a textbox "New email address" (`data-qa="newEmailInput"`), a textbox "Confirm new email address" (`data-qa="confirmNewEmailInput"`), and the buttons "Save & resend email" and "Cancel". The name "New email address" also matches the confirm field unless the match is exact.

Fill both textboxes with `t10b` plus the current time at `example.com`. Click "Save & resend email".

Assert the path is `/email-verification/sent` and the page shows "We sent an email with a verification link to" plus that second address. A live submit did. The API records the second address as `pendingEmail`. No inbox is read.

## Out of scope

A test whose only job is to check that the form is visible. A test whose only job is to check consent and legal links. Phone, preferred first name, referral, SMS, GDPR, payment, and therapist matching. Any signup host other than `app.canary.talkspace.com`.
