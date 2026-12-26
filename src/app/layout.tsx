import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "Cultural Council | IIIT Allahabad",
  description:
    "Official website of the Cultural Council, Indian Institute of Information Technology Allahabad. Home to AMS, Geneticx, Sarasva, Nirmiti, Rangtarangini, and Virtuosi.",
  keywords: [
    "IIIT Allahabad",
    "Cultural Council",
    "Effervescence",
    "AMS",
    "Geneticx",
    "Sarasva",
    "Nirmiti",
    "Rangtarangini",
    "Virtuosi",
  ],
  authors: [{ name: "Cultural Council IIITA" }],
  openGraph: {
    title: "Cultural Council | IIIT Allahabad",
    description: "Fostering arts, drama, dance, music, literature and photography.",
    type: "website",
    images: ["/images/council-logo.png"],
  },
  icons: {
    icon: "/images/council-logo.png",
    apple: "/images/council-logo.png",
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Outfit:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans bg-canvas text-ink antialiased selection:bg-amber-100 selection:text-amber-900">
        {children}
      </body>
    </html>
  );
}
