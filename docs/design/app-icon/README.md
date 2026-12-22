# Wraggies Teaching Board · [#31](https://github.com/morras619-cyber/Learners/issues/31)

The founder approved [the concept](approved-concept.png) with the Wraggies logo and “Nou verstaan ek!” replacing the lion portrait. Branch `astra/31-teaching-board-icon` starts at integration 169afaf6e14432e8e0173e99a35e2a3a3d037d01. These exports are for integration review.

![Rounded square and circular mask simulations](preview.png)

## Claude handoff

- Use [icon.png](icon.png) as the opaque 1024 × 1024 sRGB master for za.co.wraggies.app. Let the OS mask the square. The artwork extends to every corner.
- For Android adaptive icons use [android-foreground.png](android-foreground.png) over [board.png](board.png), both 1024 square. Preserve padding. A circular launcher can crop the decorative wooden edge. Derive the separate Play listing image from the master at 512 square.
- The generated concept remains archived unchanged. The board was separately restored without lettering. Both exports composite the original mobile/assets/brand/Wraggies-Wordmark.png from 40ac96cbdd723d4acf5e978436b355de9c16fa87 at native aspect ratio with a soft shadow. Widths are 896 and 552 px respectively. The tagline is small at launcher sizes.
- ImageMagick verified RGB master and background, RGBA foreground, and zero foreground alpha outside the central 66/108 diameter safe circle. Verify hashes with `sha256sum -c SHA256SUMS` here. The preview simulates a rounded square and a conservative circular crop. Physical launcher masks vary.
- The integration baseline lacks the candidate icon path. Claude should wire both configurations once available, run mobile config checks, inspect installed iOS and Android builds and return visual evidence before closing. No app changes or device tests in this handoff. The founder approval covers the concept. Review exported variants on devices before release.
