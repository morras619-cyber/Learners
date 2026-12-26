# IPS4.2 — offline pilot delivery registration

All ten pilot artwork files are registered offline. Source snapshot: a113e242ca2fa2f30938fe094b192c42270e4ea7. Final Two Seeds replacement upload: 785f8f67ed96aba4f889cba615dda590e7787e65.

- 10 exact passage IDs and title/text fingerprints; 57 linked question references, including inherited written-bank items. Full question payload fingerprints recorded and checked by the integrity validator.
- 10 static opaque 1440 x 720 WebP delivery files, each under 150 KiB; total registered bytes 1342928. The corrected Two Seeds file was decoded locally, visually checked for one bean per visible cup, and its Git blob SHA matches the uploaded bytes. No regeneration or crop.
- Nine derivatives came from the original uploaded archive. The initial Two Seeds image showed two beans per cup and remains quarantined solely for audit. The original archive is preserved for provenance, not final delivery; its Two Seeds file is superseded. Original approval checksums and new delivery fingerprints retained.
- The initial nine-registration integrity workflow passed. The final registration commit requires its own CI result; no deployment or device validation is claimed.

All ten registered files are stored outside runtime imports. Runtime approvals remain zero; no mobile, backend, database, curriculum content or independent assessment behaviour changed. Server-authoritative exposure and evidence safeguards, runtime wiring and device acceptance are later milestones.
