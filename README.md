# English Unlocked 365

English listening and speaking practice for Thai speakers. Built with the Next.js App Router, React, TypeScript, Tailwind CSS, Lucide and Manrope.

## Run locally

Use Node.js 22 or 24 and npm. In the project directory run

```sh
npm ci
npm run dev
```

Open http://localhost:3000 after configuring Firebase below. Without configuration the login screen is disabled. Every route requires a verified account, including lesson and scene links. Public GitHub Pages files contain the course content. Login controls the UI and Firestore rules secure private learning data.

New accounts start at Day 01 with no activity. Each forward step adds one activity count on the local calendar date of the configured IANA timezone. Going back and replaying can add practice steps, while completion counts distinct lessons. The streak runs from today or yesterday. Changing timezone affects future dates. Listening counts distinct lessons or scenes where synthesized playback started. Speaking counts distinct activities with a recording. These counters do not measure fluency. Quiz reports use each completed activity's latest score.

Guest history uses unlocked-guest-v2 and stays on this browser until cleared or explicitly imported. The old unlocked-v1 key contains mixed sample and real records with no provenance, so it is left untouched and never included in statistics. Import only your own guest data on shared devices. Import merges word sets and completions, keeps account scores and the account's current position on conflict and uses the larger count on overlapping calendar days to avoid double counting. It removes the guest record after a successful save. Use a dedicated browser profile or separate device for each guest.

## Explore

The App Router serves a client application with bookmarkable hash routes. Use the mobile menu or desktop sidebar.

- `/#lessons` has four levels. The opening ten lessons live in app/data.ts and the next 355 in app/course.json. Each has a different target sentence, Thai gloss and usage note, reply, example and alternative. Pronunciation guides after Day 10 use broad American IPA derived from CMUdict (see public/CMUdict-LICENSE.txt). They represent dictionary forms and suggested links, not measured audio.
- `/#vocabulary` combines lesson and scene vocabulary. Filter by Difficult before switching to flashcards for targeted practice.
- `/#scenes` has seven original two-line scenes with animated stills, Thai context and a two-question quiz. Use the transcript toggle to compare your guess.
- `/#lab` has four sound tools. Stress and pitch guides are illustrative. The melody examples use rising, falling and rise–fall pitch edits.
- `/#progress` shows activity, steps and latest scores. Repeating a quiz replaces its score.
- `/#settings` manages your account profile, goals, language, timezone and progress.

Bundled Piper examples use app/clips.json (append-only index into public/speech) and public/lab. Include a matching MP3 for every new line, reply, expression or vocabulary entry. Clips include leading and trailing padding to protect initial and final sounds. See public/voice-notices.txt for sources. The animated waveform is illustrative.

Record over HTTPS or localhost, for up to 30 seconds. The first recording downloads the bundled Vosk English model (~40 MB) for local WebAssembly recognition. No microphone audio or transcripts are sent to Firebase. Recordings stay in memory while the exercise is open. Only the practice activity is saved. A word alignment compares a normalized transcript to the prompt. It can mishear names, contractions, accents and short words. It cannot grade individual phonemes. Melody feedback estimates the direction of voiced pitch from normalized autocorrelation. Quiet recordings may be inconclusive. Playback remains available when recognition fails.

Run `node soundcheck.mjs` against the emulator build with BASE_URL set as below. It feeds bundled speech through a test MediaStream and checks the actual recognition worker and pitch estimator.

## Games

Open #games from the sidebar. Sentence shuffle and missing-word rounds use course lines. Word pairs match English and Thai. Crossword boards share letters between the vertical answer and up to four horizontal clues. Scene reply uses seven short MP4s made from the original scene stills, animated waveforms and synthesized lines. The learner waits for the clip to finish, chooses a reply, then can record the reply.

Each completed round increments the corresponding game counter in the existing learner document and adds one activity. Leaving an incomplete round restarts that round. Reset progress clears game counters. Games do not mark lessons complete or change quiz results.

With Node 24 and FFmpeg, run `node audio-check.mjs` for the audio index, pitch and word alignment. Run `node gamecheck.mjs` on the same local emulator setup as soundcheck. No paid speech service, cloud recording storage or new Firestore collection is required.

## Extend the catalog

In app/data.ts append a pipe-delimited scene with the same columns as the samples. Append its matching zero-based JPEG to public. Keep existing rows in place because their positions supply stable progress IDs starting at 365. The UI filters locally, paginates six scenes at a time and renders only the current page. For a remote catalog, use the indexed scenes table in schema.sql, preserve IDs, select published rows in ID order and apply search and category filters before requesting each range. Keep licensed audio in storage and use audio_path for the reference. The current player uses pre-rendered synthetic speech.

## Firebase Spark setup

1. Create a dedicated Spark project without linking Cloud Billing. Register a Web app. Skip Hosting, Storage, Functions and Analytics. Check [Spark terms](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) and [Firestore limits](https://firebase.google.com/docs/firestore/quotas). Exceeding a free quota can interrupt saves. Stay on Spark to avoid usage charges.
2. Enable Authentication → Google (select support email) and Email/Password. Add karrkett.github.io and any local test hostname under Authorized domains. Use the default Firebase-hosted email action handlers. Verification and reset emails include a return link to the app. Check spam and delivery quotas.
3. Create the default Firestore Native database in production mode. Publish firestore.rules via the Rules tab in that dedicated database before opening access. These rules deny all other collections. Do not overwrite unrelated project rules. No SQL setup is needed. Historical Supabase files are unused.
4. Copy .env.example to .env.local and fill in the four public Firebase Web SDK values. The Pages workflow uses the English Unlocked 365 public Firebase Web SDK configuration, including its browser API key. Restrict this key to required Firebase APIs in Google Cloud. Override all four values with Actions repository variables when changing projects. Access to private records depends on the published Firestore rules. The deployment checks Firebase Auth project identity and the Pages domain. Rebuild after changes. Never include service account keys, OAuth secrets or private tokens.
5. Test both providers on the authorized domain, including denied consent, verification, logout and a second device. Use separate browser profiles on shared computers.

Each verified learner owns one englishUnlocked365/{uid} document. Transactions guard revisions and the live listener restores progress. On conflict, reload and repeat the unsaved action. Wait for saves before leaving. The 1 MiB document limit includes the compressed profile photo. Split history into subcollections before adding unbounded events. Reset keeps preferences. Deleting an account requires recent login and removes the document before deleting the Firebase identity. These operations are separate. If identity deletion fails, sign in again and retry.

## Local verification

With Java 21 and Firebase CLI 14.27, run `firebase emulators:start --only auth,firestore --project demo-english365`. In another shell run `NEXT_PUBLIC_USE_EMULATORS=true npm run dev -- -H 127.0.0.1`. Use only disposable local emulator data. Set `export BASE_URL=http://127.0.0.1:3000` and CHROME to a Chromium executable. Run `node curriculum.mjs`, `node isolation.mjs`, `node accounts.mjs`, `npm test`, `node checks.mjs` and `node languages.mjs`. The Auth emulator intercepts email locally. Real Google consent and email delivery require a configured live project.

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
