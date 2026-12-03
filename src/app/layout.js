import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

const TITLE = "Шинэ жилийн хүлээн авалт";
const DESCRIPTION =
  "Таныг 2026 оны 12 сарын 17-нд болох шинэ жилийн хүлээн авалтад урьж байна.";

export const metadata = {
  // Vercel дээрх жинхэнэ хаягаараа заавал солино
  metadataBase: new URL("https://invitation-zeta-self.vercel.app"),
  title: TITLE,
  description: DESCRIPTION,
   icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "mn_MN",
  images: [
  {
    url: "/og.jpg", 
    width: 1200,
    height: 630,
    alt: TITLE,
  },
],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="mn"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}