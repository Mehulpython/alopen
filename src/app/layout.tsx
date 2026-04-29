import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alopen — One Identity for Every Website",
  description:
    "Never create another account. Alopen automatically generates credentials, fills signup forms, and logs you in — to any website, instantly.",
  keywords: [
    "password manager", "auto signup", "identity manager", "alopen",
    "credential manager", "password generator", "browser extension",
  ],
  metadataBase: new URL("https://alopen.io"),
  openGraph: {
    title: "Alopen — One Identity for Every Website",
    description: "Never create another account. Auto-generate credentials and log in instantly.",
    url: "https://alopen.io",
    siteName: "Alopen",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alopen — One Identity for Every Website",
    description: "Never create another account. Auto-generate credentials and log in instantly.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
