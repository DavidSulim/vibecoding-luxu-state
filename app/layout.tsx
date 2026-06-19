import type { Metadata } from "next";
import "./globals.css";
import { getLanguageServer } from "@/lib/i18n/server";
import { LanguageProvider } from "@/lib/i18n/context";
import { FavoritesProvider } from "@/lib/favorites/context";
import CookieSync from "@/components/auth/CookieSync";

export const metadata: Metadata = {
  title: "LuxeEstate - Premium Real Estate",
  description: "Find your sanctuary.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLanguageServer();

  return (
    <html lang={lang} className="h-full antialiased">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-background-light text-nordic-dark font-display selection:bg-mosque selection:text-white">
        <LanguageProvider initialLanguage={lang}>
          <FavoritesProvider>
            <CookieSync />
            {children}
          </FavoritesProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

