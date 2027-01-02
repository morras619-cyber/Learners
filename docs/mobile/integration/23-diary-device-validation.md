# D4 — diary device validation

D3 baseline commit: bf5b9f893ab5b3d74e19f1aea8ccc52e3f72fe66. Mobile validation run 49517042747 completed successfully: lint, automated tests, iOS and Android exports and Expo authentication. Full repository CI run 49517042785 was still in progress at initial inspection.

D4 corrects diary progress chrome to use the existing teal header and gold fill instead of the short-story cream header; retains existing behaviour for all other genres. Fixes ring count bounds and a minor native text style cleanup. Requests a new development-only Expo Go tunnel using the existing preview workflow.

## Device acceptance checklist (not yet performed)

- Use a Grade 4 synthetic learner in normal English home/additional language practice, Term 1, objective ENGHL-G4-T1-02-02 or ENGFAL-G4-T1-02-02. Questions are selected by practice; exact diary questions may require another round.
- Verify real passage title, date, greeting, paragraph breaks and exact original wording; see Sipho and Ayanda entries. Compare notebook, header and reading legibility with founder's approved portrait mockup.
- Switch Reading / Question, scroll, return to reading, select an answer and confirm through the existing practice controls.
- Verify Afrikaans Grade 5 diary and multi-day Jabu entry where available; test larger system text and narrow display.
- Existing G4-03 illustrations (including Sipho's approved illustration) have not been imported. Ayanda standalone artwork is still awaiting generation/approval. Do not approve the framed-image visual experience until actual registered artwork can be inspected on device.
- Preview tunnel is temporary and dependent on GitHub Actions and Expo. No production deployment, no backend or educational content changes.

D4 remains open pending new CI results, actual device feedback and image integration. No on-device validation is claimed.
