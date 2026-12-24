import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: {
    default: "LOVEONE — Your Feelings, Their Surprise ❤️",
    template: "%s | LOVEONE",
  },
  description:
    "Create a personalized AI-powered emotional surprise page for someone special. Support for love, proposals, apologies, birthdays, Mother's Day, Father's Day, friendship, anniversaries & more in Bengali, English, and Hindi.",
  keywords: [
    "LOVEONE",
    "personalized surprise website",
    "love note generator",
    "AI proposal message",
    "birthday surprise link",
    "Mother's Day wish",
    "Bengali love letter",
    "Hindi surprise message",
  ],
  openGraph: {
    title: "LOVEONE — Someone Special Deserves Something Special ❤️",
    description:
      "Turn your feelings into a beautiful personalized surprise page and share it with a unique link.",
    type: "website",
    siteName: "LOVEONE",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFF8F5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-cream-100 text-rosewood-950 min-h-screen">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
