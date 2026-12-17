# Lighthouse (mobile) results

Run on 3 December 2026 against a production build on the development machine, with
Lighthouse 12's default mobile settings (a mid-range phone on a slow 4G connection, simulated).
Pages that need a log-in were tested with the made-up demo family.

| Page                      | Performance | Accessibility | Best practices | Largest paint | Page size |
| ------------------------- | ----------- | ------------- | -------------- | ------------- | --------- |
| Home `/`                  | 99          | 100           | 100            | -             | -         |
| Parent log-in `/login`    | 99          | 100           | 100            | 1.9 s         | 186 KB    |
| Parent account `/account` | 92          | 100           | 100            | 2.5 s         | 181 KB    |
| Child progress (parent)   | 95          | 100           | 100            | 2.3 s         | 166 KB    |
| Child home `/kids/home`   | 97          | 100           | 100            | 2.3 s         | 167 KB    |
| Practice question         | 98          | 100           | 100            | 2.2 s         | 164 KB    |

The home page also scored 100 for SEO. Each page is under 200 KB in total, which matters for
families on prepaid mobile data.

**Caveat:** these were measured on the development machine, not on the real hosting. Real
numbers depend on where the server is (South African hosting will be faster for South African
families than the current US test link). Re-check after moving to South African hosting.

## How to re-run

1. `npm run build`, then `APP_URL=http://localhost:3100 npm run start -- -p 3100`
2. `npx lighthouse http://localhost:3100/login --view` (any page; Chrome must be installed)

Pages behind a log-in need the browser's cookies passed with `--extra-headers`. Do not commit
the resulting reports: they contain those cookies.
