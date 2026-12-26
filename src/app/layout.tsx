import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// No external fonts or scripts anywhere in the app. The base font, Nunito Sans (the founder's
// brand choice, Stage 24), is stored in the project and served by our own server (SIL Open
// Font License, src/app/fonts/OFL.txt): about 31 KB, once per device. Nothing is loaded from
// third parties.
const nunitoSans = localFont({
  src: "./fonts/nunito-sans-latin-wght.woff2",
  weight: "200 1000",
  display: "swap",
  variable: "--font-nunito-sans",
});
// Display face for headings and controls (founder decision, WUI6R): Fredoka 600/700, also
// stored here (SIL OFL, src/app/fonts/Fredoka-OFL.txt), cut to Latin incl. Afrikaans letters
// (about 16 KB per weight). Educational content stays in Nunito Sans.
const fredoka = localFont({
  src: [
    { path: "./fonts/fredoka-600.woff2", weight: "600" },
    { path: "./fonts/fredoka-700.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-fredoka",
});

export const metadata: Metadata = {
  title: "Wraggies",
  description:
    "Wraggies: Nou verstaan ek! Practice aligned to the South African CAPS curriculum, Grades 1-7.",
  applicationName: "Wraggies",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d4ed8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-ZA" className={`${nunitoSans.variable} ${fredoka.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
