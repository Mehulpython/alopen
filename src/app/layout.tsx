import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alopen — One Identity for Every Website",
  description: "Never create another account. Alopen automatically generates credentials, creates accounts, and logs you in — to any website, instantly.",
  keywords: ["password manager", "auto signup", "identity manager", "alopen", "credential manager"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
