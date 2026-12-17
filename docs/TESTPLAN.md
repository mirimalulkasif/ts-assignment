# Signup test plan

10 Playwright tests for registration and email verification at:

https://app.canary.talkspace.com/signup/autoswitchpt

No test code in this change. Implementation waits for approval of this plan, then one test at a time.

## Decisions needed before any test is written

1. Approve these 10 tests, including the assertions that are still unknown.
2. Say whether a test may create a real account on canary. T08 and T09 create the account and reach the six digit boxes. T10 also registers, using mail.tm.
3. The success screen after the code, and the exact regular expression for the code, stay unset until a live confirmation email is seen. T10 does not need a user-provided mailbox.

## What was checked on 17 Dec 2026

The page was opened in headless Chromium. Nothing was typed and the form was not submitted. The final URL stayed `https://app.canary.talkspace.com/signup/autoswitchpt`. The HTTP status of the document was 200. The title was "Talkspace". The HTML shell is empty until JavaScript runs; the form was visible within about 15 seconds. The document was served with `last-modified: Wed, 16 Dec 2026 19:18:37 GMT` (21:18 Asia/Jerusalem).

The same response loads `/static/js/index.112c32a86b.js`. Validation messages below that are marked **bundle** come from that file. They were not triggered in the browser. The route in that bundle is `/signup/:slugName?`, so `autoswitchpt` is the slug.

Screenshots of the render, the empty-field blur, and the open State list are in the project store:

- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/first-screen.png`
- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/after-blur.png`
- `/cursor/stores/bc-deaaebc9-a1ed-4395-987b-403b474bb446/media/signup-autoswitchpt/state-dropdown-open.png`

## First screen (observed)

In order:

- Talkspace logo
- Heading: Create your account
- Second heading: Sign up to join over 1 million people who already feel happier.
- Email: label "Email", `input type=email name=email`, placeholder "Email", `aria-required=true`, native `required` is false
- Password: label "Password", `input type=password name=password autocomplete=new-password`, placeholder "Enter password", `aria-required=true`
- Nickname: label "Nickname", `input type=text name=nickname`, placeholder "Enter nickname", `aria-required=true`
- Country: label "Country", custom searchable text input, displayed value "United States"
- State: label "State", custom select, placeholder "State". The open list began Alabama, Alaska, Arizona, Arkansas. The rest of the list was not copied.
- Submit button: Create account (`type=submit`)
- Consent text: By clicking 'Create account' you consent to Telemedicine, confirm that you are over 13, agree to Talkspace cancellation policy, and accept our Terms of use, Privacy policy, and Notice of US State Privacy Rights.
- Links that open a new tab: Telemedicine `https://www.talkspace.com/public/telemedicine`, Terms of use `https://www.talkspace.com/public/terms`, Privacy policy `https://www.talkspace.com/public/privacy-policy`, Notice of US State Privacy Rights `https://www.talkspace.com/public/notice-of-us-state-privacy-rights`
- "Talkspace cancellation policy" is an anchor with no href
- "Already have an account? Log in" links to `https://app.canary.talkspace.com/login`

Also observed:

- No checkboxes. Consent is the paragraph above.
- No asterisks, no helper text, no cookie banner, no error banner, no login wall.
- Focusing and leaving Email, Password, and Nickname empty showed no inline error, no `role=alert`, and no `aria-invalid=true`.
- No second step was visible.
- The first screen does not mention email verification, a code, or a confirmation email.
- Clicks and tabs on this screen did not POST to a signup API. POSTs seen were telemetry and config (Braze, LaunchDarkly, New Relic, Stripe, Mixpanel, and a match API `dispatcher/entrypoint`).

The bundle's fallback body copy is "We're excited that you've decided to move forward with Talkspace. Now let's create your account." That sentence was not on this page. Tests assert the headings that rendered.

Fields present in the bundle and absent on this render: phone, preferred first name, "How did you hear about us?", SMS consent, GDPR consent. Tests do not fill or assert those unless a later run shows them.

## Unknowns

These were not observed. Tests must not invent them.

- The URL and heading of the page after a successful Create account click. The user confirmed that page is 6 digit boxes waiting for the code. The registration client reads `redirectURL` from the response and navigates there. That URL was not captured.
- Which registration endpoint this slug uses. The client has `POST {apiEndpoint}/v2/registration` and `POST {apiEndpoint}/v2/registration/cognito`, chosen by `isCognitoLoginEnabled`. That flag was not read for this page.
- Whether this slug's parent passes `generalErrorScreen`. If it does, and `showGeneralErrorScreen`, `onClickTryAgain`, a client web origin, and an email are all set, the create-account form is replaced by the "Check your email" screen described below. The parent call was not in the inspected bundles. That screen is not the page the user confirmed after registration.
- The option value behind the visible "United States". The form's default country prop is `US`, and the state list is US states. The test leaves the displayed country as United States.
- The full State list.
- Whether empty-field messages appear only on submit. Blur showed none. Submit was not clicked.
- Which DOM node shows a password failure. The checker returns a specific sentence. The form schema's password failure message is the generic "Please enter a password." The first run of T04 records which sentence is visible.
- Whether `mailinator.com`, `mailiantor.com`, or `talkspace.m8r.co` are rejected. A helper in the bundle returns true when an email contains one of those strings. It was not confirmed on this form. Those three domains are still avoided. mail.tm is the chosen inbox for T10.
- Server error text for a duplicate email. The numeric map below has no "already registered" sentence.
- Behavior for API code 121. The map value is null.
- Mobile layout. Only a desktop-sized headless window was used.

## Environment assumptions

- Target is canary only, at the URL above.
- The app is a client-rendered React page. A test waits until the heading "Create your account" is visible, rather than treating the empty HTML shell as ready.
- Playwright and TypeScript are added only when implementation of T01 is explicitly requested. Versions are the current releases at that time. This plan does not pin them.
- One browser project is enough to start: Chromium, desktop. No other browser is in scope until asked.
- Tests 2 through 6 submit invalid data and assert the URL is still the signup URL.
- T08 and T09 create a canary account and reach the six digit boxes. T10 also registers, with a mail.tm address. Each of those tests needs an explicit go-ahead before it is written.
- Canary can change. If a rendered string differs from this plan, stop and update this document. Do not loosen the assertion to make the test pass.
- Tests do not depend on Braze, LaunchDarkly, New Relic, Stripe, or Mixpanel.
- No production data, no shared password, no real person's email.

## Shared data

Generated at runtime for any test that needs valid values:

- Email for T01 through T09: unique, with a normal `name@domain` shape, TLD of at least two letters. Not `mailinator.com`, `mailiantor.com`, or `talkspace.m8r.co`.
- Email for T10: a temporary address created through the Mail.tm API. mail.tm is the chosen inbox. The three domains above are still avoided.
- Password: 12 characters, letters and digits, different from the email and from the nickname, length between 8 and 80 inclusive.
- Nickname: 2 to 10 characters, letters and digits only, first character a letter. Unique per run so a previous canary account is less likely to collide. Example shape: `T` plus digits, total length at most 10.
- Country: leave the displayed "United States".
- State, when a valid state is required: Alabama, because it was visible in the open list.

Invalid samples:

- Email: `not-an-email`
- Password: `short1` (7 characters)
- Nickname: `bad name` (contains a space)

## Validation rules from the bundle

Used by the create-account form (`passwordInputMode` 3). Not yet shown by a live submit.

Email, empty or failing the checker: "Please enter an email."

The checker is:

```
/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
```

Password checker for this form:

- Empty: "Please enter a password."
- Fewer than 8 characters: "Password must be at least 8 characters."
- More than 80 characters: "Password must be less than 81 characters."
- Equal to the email: "Password cannot be the same as the email address."
- Equal to the nickname: "Password cannot be the same as the nickname."
- The weak and so-so strength sentences in the same function run for password modes 0 and 1. This form uses mode 3, so those sentences are not part of these tests.

Nickname:

- Empty, while the nickname field is shown: "Please enter a nickname."
- Characters outside `A-Z`, `a-z`, and `0-9`: "Can't contain special characters or spaces."
- Shorter than 2 characters: "Must be at least 2 characters."
- Longer than 10 characters: "Must be shorter than 11 characters."
- Does not start with a letter: "Must start with a letter."

Country, when the country control is shown and empty: "Please select a country"

State, when the country/state controls are shown and the country is `US` and no state is selected: "Please select a state."

This page showed both controls and a US state list, so T02 and T06 expect the state message. They do not clear the displayed United States, so they do not expect the country message.

If the API returns a numeric code, the form maps:

| Code | Where | Message |
| --- | --- | --- |
| 0, 1, 106 | general | Please complete all the mandatory fields |
| 103 | email | There was an error while registering. |
| 104 | nickname | Nickname already used |
| 400 | general | There was an error while registering. |
| 500 | general | An error occurred |

A non-numeric message is shown as a general error. None of these were triggered live. No test requires them. If T08 hits one, record the code and the visible text and stop.

## How email verification would be observed

The user confirmed the page after registration: 6 digit boxes waiting for the code. Verification on this flow is code entry, not a link. T08 and T09 create the canary account and reach those boxes. T09 asserts the boxes and does not enter a code. T10 uses mail.tm to create the address, register, read the confirmation email, and enter the code. T10 is not blocked on a user-provided mailbox. The URL, heading, and exact box markup of that page were not part of the confirmation. The success screen and the exact code regular expression are not set until a live confirmation email is seen.

These bundle screens were not the confirmed next page:

Candidate A, same create-account component, only if the parent passes `generalErrorScreen` (not confirmed for this slug). Visible copy in the bundle:

- Title: Check your email
- Body: We sent an email verification to {the submitted email}.
- Button: Didn't receive an email? Try again (the apostrophe in the bundle is the Unicode right single quotation mark)
- Link: Already have an account? Log in, pointing at `{clientWebEndpoint}/login`

Candidate B, server `redirectURL` after `POST /v2/registration` or `POST /v2/registration/cognito`. The URL is whatever the response contains.

Candidate C, other routes present in the client and not opened from this URL:

- `/email-verification`
- `/email-verification/sent`
- `/email-verification/otp`
- `/email-verification/expired`
- `/email-verification/change-email`

Copy found on those routes includes "Before matching with a provider, verify your email", "We sent an email with a verification link to", "Verification email sent", "Please follow the instructions in the email to verify your account.", "Resend email", and "Email resent". The OTP path submits when the entered code length is 6. The confirmed next page is code entry. A verification link is not the challenge for this flow.

T10 obtains the 6-digit code from the Mail.tm API. The boxes can be asserted without opening the email. The code pattern is not fixed until a live message is seen.

## Tests

Locators use the accessible name (heading, label, button, link). `name=email`, `name=password`, and `name=nickname` are the fallback for the inputs. `data-qa` values in the bundle (`createAccountPasswordInput`, `createAccountSubmitButton`, and the link ids) were not confirmed in the live DOM, so they are not the primary locator.

### T01. The signup URL shows the create-account form

Steps: open the URL and wait for the heading.

Assert:

- URL is `https://app.canary.talkspace.com/signup/autoswitchpt`
- Heading "Create your account" is visible
- Heading "Sign up to join over 1 million people who already feel happier." is visible
- Email, Password, Nickname, Country, and State are visible with the labels and placeholders listed above
- Country displays "United States"
- Button "Create account" is visible
- The consent paragraph's visible text matches the sentence recorded above
- "Log in" is visible
- The page does not show "Check your email", "verify your email", or "verification"

### T02. Submitting an empty form shows the required messages

Steps: open the URL, leave Email, Password, Nickname, and State untouched, leave Country as displayed, click "Create account".

Assert the URL is unchanged and the visible text includes:

- Please enter an email.
- Please enter a password.
- Please enter a nickname.
- Please select a state.

Do not assert a country error. If the visible strings differ, stop and correct this list from the DOM before T03.

### T03. An invalid email is rejected with the email message

Steps: fill Password, Nickname, and State with valid shared data, set Email to `not-an-email`, leave Country as displayed, submit.

Assert the URL is unchanged and "Please enter an email." is visible. The same sentence is used for an empty email and for a failed format check, so this test does not look for a distinct "invalid email" sentence.

### T04. A short password is rejected

Steps: fill Email, Nickname, and State with valid shared data, set Password to `short1`, leave Country as displayed, submit.

Assert the URL is unchanged. The intended visible sentence is "Password must be at least 8 characters." If the DOM shows only "Please enter a password.", record that and update this assertion before treating the run as a pass. The other password sentences in the checker (too long, same as email, same as nickname) are constraints on T08's data. They are not separate tests.

### T05. A nickname with a space is rejected

Steps: fill Email, Password, and State with valid shared data, set Nickname to `bad name`, leave Country as displayed, submit.

Assert the URL is unchanged and "Can't contain special characters or spaces." is visible. Length and leading-digit rules stay in the validation section. They are not separate tests.

### T06. United States with no state is rejected

Steps: fill Email, Password, and Nickname with valid shared data, leave Country as "United States", leave State on its placeholder, submit.

Assert the URL is unchanged and "Please select a state." is visible.

### T07. Consent links and Log in

Steps: open the URL. Do not submit.

Assert:

- Telemedicine, Terms of use, Privacy policy, and Notice of US State Privacy Rights have the hrefs listed above
- "Talkspace cancellation policy" has no href
- Log in href is `https://app.canary.talkspace.com/login`

Do not follow the links off the signup origin except to read `href`.

### T08. Valid registration leaves the form only when the server accepts it

Needs an explicit request to implement this test, plus permission to create a canary account.

Steps: fill Email, Password, and Nickname with fresh valid shared data, leave Country as "United States", choose Alabama, submit, and wait until the button is no longer pending or a new heading appears.

Assert:

- None of the client messages from T02 through T06 are visible after submit
- The next page is the 6 digit code boxes in T09
- Record the final URL, the main heading, and the full visible body text

If the form stays up with a server message, record that message and stop. That result is evidence for this plan, not a pass. A later edit of T08 can assert the recorded message only after it has been seen.

### T09. The post-submit screen is 6 digit code boxes

Observed by the user after registration: the next page is 6 digit boxes waiting for the code. This is code entry, not a link.

Assert:

- Six digit boxes are visible and waiting for the code
- The page does not ask the user to follow a verification link

The URL, heading, and exact markup of the boxes were not part of this confirmation. Record them on the first run. Do not enter a code in T09.

### T10. Complete registration with a mail.tm code

T10 uses mail.tm. It is not blocked on a user-provided mailbox. T08 and T09 still create the canary account and reach the six digit boxes. T10 registers with its own mail.tm address and then enters the code.

1. Call the Mail.tm API to create a temporary email address.
2. Register on https://app.canary.talkspace.com/signup/autoswitchpt with that address.
3. Wait for the confirmation email.
4. Retrieve the email through the Mail.tm API.
5. Extract the confirmation code with a regular expression.
6. Enter the code in Playwright into the six digit boxes.
7. Verify successful registration.

mailinator.com, mailiantor.com, and talkspace.m8r.co are still avoided. mail.tm is the chosen inbox.

The success screen and the exact code regular expression are not invented here. Both wait until a live confirmation email is seen. On that run, record the message text, the expression that matches the code, and the screen after the code is entered. Until then, step 7 asserts only that registration succeeded, without a fixed heading or sentence.

## Out of scope

Phone, preferred first name, referral, SMS, GDPR, payment, therapist matching, and any host other than `app.canary.talkspace.com` for the signup flow. Legal links may point at `www.talkspace.com`; T07 only checks `href`.
