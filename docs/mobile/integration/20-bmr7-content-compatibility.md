# BMR7 cross-branch compatibility gate

The founder authorised BMR7 on 15 December 2026. The canonical reviewed backend question banks and marking lock belong to integration; the mobile branch's frozen audit banks are historical snapshots, not a source for database imports.

The full [BMR7 plan](https://github.com/morras619-cyber/Learners/blob/learners-mobile-development/docs/mobile/bmr7/plan.md), exact divergence ledger, regression checks and [BMR6 results](https://github.com/morras619-cyber/Learners/blob/learners-mobile-development/docs/mobile/bmr6/verification-plan.md) are maintained on the mobile development branch. BMR7 content compatibility checks both branches using an isolated test database. No hosted credentials or writes. The workflow reports the exact tested commit pair and fails on new unreviewed divergence.

The 17 known historical differences are not permission to overwrite backend banks. Review content and renderer associations, update only explicitly approved snapshots/variants, preserve marking lock and S1–S9, and obtain founder approval of exact checked content before any deployment. A successful check is not itself deployment approval. Required branch status/merge protection remains a separate BMR7.5 task. No production release authorised.
