# Decision pack: checking parents' passwords against known leaks

**Status: for the founder to decide. Not switched on.**

## What it does

When a parent creates an account or changes their password, the app would check whether that
password has appeared in a known data breach (for example "Password123"). If it has, the
parent is asked to choose another. This stops the most common way accounts are broken into:
people re-using a password that criminals already have.

## How it works, and what leaves our server

Our login library (Better Auth) has a ready-made add-on for this that uses the free "Have I
Been Pwned" password service (run by Troy Hunt, served through Cloudflare). We would not write
any of the checking ourselves.

1. Our server scrambles the password with a standard one-way function (SHA-1).
2. It sends only the **first 5 characters** of that scrambled value to the service.
3. The service sends back a list of hundreds of scrambled leaked passwords that start with
   those 5 characters, and our server checks the list itself.

The service never sees the password, the full scrambled value, the email address or anything
about the child. It cannot tell which password was checked (this is called "k-anonymity").

## Things to weigh

| For                                                 | Against                                                                                               |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Free, widely used, and built into our login library | Our server contacts an outside service (outside South Africa) on sign-up and password change          |
| Protects parents who re-use passwords               | If that service is down, we must choose: let the password through, or make the parent try again later |
| Nothing personal is sent                            | A lawyer may want it mentioned in the Privacy Notice                                                  |

## Claude's suggestion (your decision)

Switch it on, and if the service can't be reached, let the password through (we already
require at least 10 characters and slow down guessing). Mention it in one sentence in the
Privacy Notice. It is about 10 lines of code plus tests.

## Questions for you

1. Switch it on? (yes / no / ask the lawyer first)
2. If the service is down: let the password through, or ask the parent to try again later?
