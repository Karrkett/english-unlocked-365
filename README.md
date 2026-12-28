# English Unlocked 365

English listening and speaking practice for Thai speakers. Built with the Next.js App Router, React, TypeScript, Tailwind CSS, Lucide and Manrope.

## Run locally

Use Node.js 22 or 24 and npm. In the project directory run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build use `npm run build` followed by `npm start`. No accounts or environment variables are required.

The dashboard starts with a fictional learner named Alex and seven completed days. Open Settings to change the display name or reset progress to Day 01. Reset clears the local profile's activity and vocabulary. The browser stores progress under `unlocked-v1`. A practice step counts when the learner advances. Listening and speaking totals count distinct activities advanced past those steps. They do not measure skill or require microphone use.

## Explore

The App Router serves a client application with bookmarkable hash routes. Use the mobile menu or desktop sidebar.

- `/#lessons` has four levels. Days 01–10 are individually written. Days 11–365 use repeated workplace sentence frames with rotating topics, translations and drills. These are sample exercises awaiting editorial review.
- `/#vocabulary` combines lesson and scene vocabulary. Filter by Difficult before switching to flashcards for targeted practice.
- `/#scenes` has seven original two-line scenes with animated stills, Thai context and a two-question quiz. Use the transcript toggle to compare your guess.
- `/#lab` has four sound tools. Stress and pitch guides are illustrative. Browser voices vary in their ability to render emphasis and linking.
- `/#progress` shows activity, steps and latest scores. Repeating a quiz replaces its score.
- `/#settings` manages the local profile.

Browser speech synthesis requires an available English voice. The waveform is decorative. No prerecorded speech is bundled. Recordings use MediaRecorder on localhost or HTTPS with microphone permission. They remain in memory until you leave that practice step. Voice services may use network access depending on the device.

## Extend the catalog

In app/data.ts append a pipe-delimited scene with the same columns as the samples. Append its matching zero-based JPEG to public. Keep existing rows in place because their positions supply stable progress IDs starting at 365. The UI filters locally, paginates six scenes at a time and renders only the current page. For a remote catalog, use the indexed scenes table in schema.sql, preserve IDs, select published rows in ID order and apply search and category filters before requesting each range. Keep licensed audio in storage and use audio_path for the reference. The current player uses synthesis.

## Optional Supabase setup

The browser client factory and local repository are in app/store.ts. To prepare a new database, run schema.sql in Supabase SQL Editor and put NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. Restart Next.js. The schema enables row-level security for authenticated users' own progress and public reads of published scenes. Never expose a service role key.

Authentication UI, migration and sync are future work. Setting credentials alone does not enable them. Connect Supabase Auth, then load and upsert learner_progress by authenticated user ID in an async repository. Confirm which profile to retain before reconciling device and cloud data.

## Verification

With the server running, use `npm test` for responsive layouts, quizzes, flashcards and persistence. Run `node checks.mjs` for mobile navigation, search, pagination, transcript controls and recording with a simulated microphone. Tests open isolated Chromium contexts. Set CHROME to your Chromium executable if it differs from /usr/bin/chromium. BASE_URL overrides the local server address. Confirm real voice quality, microphone permissions and playback on target iOS hardware before release.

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
