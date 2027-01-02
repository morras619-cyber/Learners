/** The Wraggies logo at the top left of the pages before a child is signed in, as on the home. */
import Image from "next/image";
import sk from "./sketch.module.css";

export function BigLogo() {
  return (
    <Image
      className={sk.logo}
      src="/sketch/wraggies-logo.webp"
      alt="Wraggies: Nou verstaan ek!"
      width={320}
      height={154}
      priority
      unoptimized
    />
  );
}
