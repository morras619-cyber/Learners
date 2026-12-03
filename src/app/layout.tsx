import type { Metadata, Viewport } from "next";
import "./globals.css";

// No external fonts or scripts anywhere in the app: we use the device's own
// system fonts, so nothing is loaded from third parties on children's screens.

export const metadata: Metadata = {
  title: "Learners",
  description: "Practice aligned to the South African CAPS curriculum, Grades 1-7.",
  applicationName: "Learners",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d4ed8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-ZA" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
