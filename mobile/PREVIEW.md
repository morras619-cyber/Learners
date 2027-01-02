# On-demand mobile preview

Only on learners-mobile-development. To start a fresh preview of the latest branch, update mobile/.preview-request with a unique request identifier and commit it to that branch. This triggers the preview workflow; ordinary app changes do not start a preview. A new request cancels the previous preview. No default branch changes required.

Open Actions > Learners mobile preview > latest run > preview > Start temporary Expo Go tunnel in Safari. Copy the exps:// address into Safari and open Expo Go using the personal account matching the Expo secret. The live log is the primary source; the job summary may not appear until the step finishes. The address expires when the runner stops (up to 60 minutes). Cancel the run when finished to conserve Actions minutes. Rerunning an old run previews its original commit, not the latest branch.

The Expo secret must remain a personal access token matching Expo Go. Never put its value in source or logs. This is a development preview, not production hosting or a release. GitHub Actions usage limits and Expo tunnel availability apply.

## Sample learner (preview tools only)

The sample learner (`App.js`: made-up questions marked on the phone, sample lessons and daily
missions) appears only when `EXPO_PUBLIC_PREVIEW_TOOLS=1`, the `development` profile and Expo Go
previews that set it. Every other build starts at `StoreApp.js`, which opens real sign-in only, and
leaves the sample files out of its JavaScript (A-SAF-2; checked by
`scripts/review/store-bundle-scan.cjs` in `candidate-mobile-verification.yml`).
