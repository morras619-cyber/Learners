# Pizza Shop V2 intake

The founder-uploaded `Wraggies-Pizza-Shop-V2-integration.zip` is the verified immutable original baseline (55 files). See [PS1 audit](../../../../docs/specs/pizza-shop-v2-ps1-audit.md).

From the repository root, extract into an isolated temporary workspace, not into the existing native app:

```sh
python3 scripts/extract-pizza-v2.py --output /tmp/wraggies-pizza-v2
cd /tmp/wraggies-pizza-v2
npm test
```

The extractor validates the exact SHA-256, archive manifest and CRC, refuses unsafe member paths and existing destinations. Preserve this ZIP. Work on a separate extracted copy. All grade/term profiles remain provisional. Do not enable the game for connected learners until curriculum and integration approval.
