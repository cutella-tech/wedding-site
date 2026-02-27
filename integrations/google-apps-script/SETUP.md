# RSVP Google Sheet Setup

## 1. Create the webhook script
1. Open [script.new](https://script.new).
2. Replace the default code with the contents of `integrations/google-apps-script/rsvp-webhook.gs`.
3. Save the project (for example: `wedding-rsvp-webhook`).

In the script config:
- `SPREADSHEET_ID` is your spreadsheet.
- `RESPONSES_SHEET_NAME` is the append-only sheet for RSVP submissions.

## 2. Optional: set a shared token
1. In `rsvp-webhook.gs`, set `CONFIG.SHARED_TOKEN` to a long random string.
2. In your backend environment, set `RSVP_WEBHOOK_TOKEN` to the same value.

Do not put this token in frontend code.

## 3. Deploy as Web App
1. In Apps Script, click `Deploy` -> `New deployment`.
2. Type: `Web app`.
3. Execute as: `Me`.
4. Who has access: `Anyone`.
5. Click `Deploy`.
6. Copy the `Web app URL` (ends with `/exec`).
7. Open the `/exec` URL in an incognito window.
   - If it redirects to Google login, access is still restricted and browser submissions will fail with 401.

## 4. Wire the site to the webhook
1. Copy `.env.example` to `.env` (or set env vars in your hosting platform).
2. Set:
   - `RSVP_WEBHOOK_URL` to your Apps Script `/exec` URL
   - `RSVP_WEBHOOK_TOKEN` if token protection is enabled
3. Run the app through backend server: `npm run serve`

## 5. Publish and test
1. Run `npm run serve`.
2. Submit RSVP from the page.
3. Confirm a new row is appended in `RESPONSES_SHEET_NAME`.

## Notes
- This version is append-only (no matching/updating existing guest rows).
- One row is written per guest, including additional guest when provided.
- Known columns are used directly (no fuzzy column detection):  
  `Submitted at`, `Guest`, `Email`, `Confirmation of coming`, `Dietary concerns`, `Transport needed?`, `Notes`, `Additional guest?`, `Source`.
- Frontend only calls local `/api/rsvp`; Apps Script URL and token stay server-side.
