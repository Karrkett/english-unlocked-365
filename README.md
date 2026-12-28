# English Unlocked 365

English listening and speaking practice for Thai speakers. Built with the Next.js App Router, React, TypeScript, Tailwind CSS, Lucide and Manrope.

## Run locally

Use Node.js 22 or 24 and npm. In the project directory run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build use `npm run build` followed by `npm start`. No accounts or environment variables are required.

Guest practice is available without configuration. Use the large practice button or open #lessons, #scenes, #vocabulary or #lab. Home, dashboard statistics, progress and settings require a verified account. If the backend is missing, registration and sign-in are disabled with a configuration notice. A local browser save is required for guest practice.

New accounts start at Day 01 with no activity. Each forward step adds one activity count on the local calendar date of the configured IANA timezone. Going back and replaying can add practice steps, while completion counts distinct lessons. The streak runs from today or yesterday. Changing timezone affects future dates. Listening counts distinct lessons or scenes where synthesized playback started. Speaking counts distinct activities with a recording. These counters do not measure fluency. Quiz reports use each completed activity's latest score.

Guest history uses unlocked-guest-v2 and stays on this browser until cleared or explicitly imported. The old unlocked-v1 key contains mixed sample and real records with no provenance, so it is left untouched and never included in statistics. Import only your own guest data on shared devices. Import merges word sets and completions, keeps account scores and the account's current position on conflict and uses the larger count on overlapping calendar days to avoid double counting. It removes the guest record after a successful save. Use a dedicated browser profile or separate device for each guest.

## Explore

The App Router serves a client application with bookmarkable hash routes. Use the mobile menu or desktop sidebar.

- `/#lessons` has four levels. The opening ten lessons live in app/data.ts and the next 355 in app/course.json. Each has a different target sentence, Thai gloss and usage note, reply, example and alternative. Pronunciation guides after Day 10 use broad American IPA derived from CMUdict (see public/CMUdict-LICENSE.txt). They represent dictionary forms and suggested links, not measured audio.
- `/#vocabulary` combines lesson and scene vocabulary. Filter by Difficult before switching to flashcards for targeted practice.
- `/#scenes` has seven original two-line scenes with animated stills, Thai context and a two-question quiz. Use the transcript toggle to compare your guess.
- `/#lab` has four sound tools. Stress and pitch guides are illustrative. Browser voices vary in their ability to render emphasis and linking.
- `/#progress` shows activity, steps and latest scores. Repeating a quiz replaces its score.
- `/#settings` manages your account profile, goals, language, timezone and progress.

Browser speech synthesis requires an available English voice. The waveform is decorative. No prerecorded speech is bundled. Recordings use MediaRecorder on localhost or HTTPS with microphone permission. They remain in memory until you leave that practice step. Voice services may use network access depending on the device.

## Extend the catalog

In app/data.ts append a pipe-delimited scene with the same columns as the samples. Append its matching zero-based JPEG to public. Keep existing rows in place because their positions supply stable progress IDs starting at 365. The UI filters locally, paginates six scenes at a time and renders only the current page. For a remote catalog, use the indexed scenes table in schema.sql, preserve IDs, select published rows in ID order and apply search and category filters before requesting each range. Keep licensed audio in storage and use audio_path for the reference. The current player uses synthesis.

## Connect Supabase

1. Create or select a Supabase project. Apply supabase/migrations/202612280001_learners.sql once in the project SQL editor or use Supabase migrations. The older schema.sql is not the account schema. No service key or Edge Function is needed.
2. Copy .env.example to .env.local. Set NEXT_PUBLIC_SUPABASE_URL to the project API URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the **publishable** key. Keep all private keys, client secrets and database passwords out of Git, Actions variables and browser code. Restart Next after any changes.
3. Under Authentication → URL Configuration set Site URL to https://karrkett.github.io/english-unlocked-365/ and add the exact site URL plus https://karrkett.github.io/english-unlocked-365/?reset=1 to Redirect URLs. For development also add http://localhost:3000/ and http://localhost:3000/?reset=1 or the equivalent URL with your chosen local port. Keep the trailing slash. Use a dedicated HTTPS domain for stronger origin isolation if other repositories publish pages on the same host.
4. Enable the Email provider, Confirm email and a minimum eight-character password. Configure production SMTP, rate limits and the default ConfirmationURL links in signup and recovery templates. Open verification and password reset emails in the browser that started the PKCE flow. The application calls resetPasswordForEmail and then updateUser in the recovery session.
5. For GitHub Pages set the four public names from .env.example under Repository Settings → Secrets and variables → Actions → Variables. Changing variables alone does not trigger a build. Run Publish English Unlocked on main after setting them. All NEXT_PUBLIC values are visible to visitors.
6. Register a test account. Complete the optional three-question placement check or pick a starting level. Placement is an informal suggestion and never marks lessons complete. Profile photos are cropped locally to a 160px JPEG stored in the private profile row.

### Google and LINE

Use the Supabase Auth callback URL displayed by your project, normally https://PROJECT_REF.supabase.co/auth/v1/callback, as the provider redirect URI. Supabase then redirects to the application. Never send a provider secret to the frontend.

- **Google**. Create a Web application OAuth client in Google Cloud, configure consent and test users, allow the callback above, then enter client ID and secret in Supabase Authentication → Providers → Google. Enable it and set NEXT_PUBLIC_GOOGLE_ENABLED=true.
- **LINE**. Create a LINE Login web channel, register that callback, request email access, enable OpenID Connect and grant the test account access. In Supabase Auth add a **custom OIDC** provider with identifier custom:line (enter line if the UI supplies the prefix). Set issuer https://access.line.me, discovery https://access.line.me/.well-known/openid-configuration, client ID to channel ID and client secret to channel secret. Enable PKCE S256 and request openid profile email. Require a usable email and retain signature, nonce and issuer validation. Confirm that the project supports custom OIDC and LINE's ES256 ID tokens. If your project cannot support this configuration, keep NEXT_PUBLIC_LINE_ENABLED=false. Once configured, set it to true and rebuild. The button calls Supabase signInWithOAuth with the exact custom provider identifier.
- Verify each provider in its own private browser window. Approve the consent screen, check the return URL, onboarding and the Supabase user identity, sign out and sign in again. Check that denying consent never reveals the dashboard. These flows need live provider credentials and cannot be certified by the email tests.

### Data and sync

Nine tables use foreign keys to auth.users, RLS and owner-only reads. Direct client writes are revoked. The transaction in save_learner verifies auth.uid(), checks a revision and upserts normalized data. Concurrent writes never silently replace a newer revision. If a conflict appears, reload and repeat unsaved changes. Wait for Saving to clear before closing the browser. Other devices refresh on focus or every 30 seconds while visible. A failed connection shows a retry warning. Guest data and account state use separate storage. Only the Supabase session and language preference persist locally for signed-in users.

Progress reset clears the account's activities, scores, vocabulary and placement result but retains the profile. Account deletion requires confirmation and uses delete_own_account with a verified caller ID. Deleting auth.users cascades to all nine tables. This does not delete a Google or LINE identity. For a public rollout, consider requiring recent reauthentication for sensitive operations and configure Supabase abuse protection.

## Verification

With the server running, use `npm test` for responsive layouts, quizzes, flashcards and persistence. Run `node checks.mjs` for mobile navigation, search, pagination, transcript controls and recording with a simulated microphone. Tests open isolated Chromium contexts. Set CHROME to your Chromium executable if it differs from /usr/bin/chromium. BASE_URL overrides the local server address. Confirm real voice quality, microphone permissions and playback on target iOS hardware before release.

Run `node curriculum.mjs` to validate counts, unique fields and Thai content. In a disposable migrated database with a privileged test role, run supabase/tests/isolation.sql using psql with ON_ERROR_STOP=1. The test rolls back its two users.

For `node accounts.mjs`, use only a local disposable Supabase test instance. Serve the configured app at http://127.0.0.1:3555/ with that Site URL and recovery URL allowlisted, email confirmation enabled, and Mailpit HTTP API on 127.0.0.1:58025. The verification URL must use 127.0.0.1. The script creates and deletes temporary users, verifies email delivery, compares two browser contexts, checks initial counts, completion, restoration, import, reset and deletion. Do not point it at production.

## Media

The headphone illustration was modeled and rendered for this project. The seven scene photographs are stored locally in the order listed in assets.txt and sourced from Unsplash under the [Unsplash License](https://unsplash.com/license). Dialogues are fictional. No movie scripts or movie audio are included.

## Language

The interface starts in Thai. The TH / EN control in the header saves the choice
under unlocked-language on this browser. Practice sentences remain in English
and lesson explanations remain in Thai. Run `node languages.mjs` with the same
browser setup as the other tests to check both languages.

## GitHub Pages

Every push to main, including edits made on GitHub and merged pull requests,
runs Publish English Unlocked. It builds with Node 24 and publishes the resulting
files to gh-pages. GitHub Pages serves the branch root. Keep that source setting
and edit main only. Use Actions → Publish English Unlocked → Run workflow on main
to retry manually. A failed build leaves the previously published site in place.

For local verification use `npm run build:pages` and mount out/ under
/english-unlocked-365/ on a static server. Set BASE_URL to the project URL
without its trailing slash. Regular builds still use the root path.
