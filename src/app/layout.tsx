import "./globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppProviders } from "./providers";

export const metadata: Metadata = {
  title: "Sydney Sports Facility Explorer",
  description:
    "Search Sydney on a map and browse sports experiences from Storyblok — filters stay in sync with the map.",
};

const RootLayout = ({
  children,
}: Readonly<{
  children: ReactNode;
}>) => (
  <html lang="en-AU" className="h-full">
    <body className="min-h-full antialiased">
      <AppProviders>{children}</AppProviders>
    </body>
  </html>
);

export { RootLayout as default };
