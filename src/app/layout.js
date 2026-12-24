import "./globals.css";

const title = "Cold Feet – Endless Snowman Runner";
const description = "Pick a snowman, leap over icy gaps and dodge obstacles as the trail speeds up. Play free in your browser on mobile or desktop and share your best score.";
const image = {
  url: "/cold-feet-lobby.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Cold Feet – Classic Frosty in a top hat and red scarf on a snowy mountain trail.",
};

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://cold-feet-iota.vercel.app"),
  title,
  description,
  applicationName: "Cold Feet",
  authors: [{ name: "Yash Vishnoi", url: "https://yashvishnoi.me" }],
  category: "games",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Cold Feet",
    locale: "en_US",
    url: "/",
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
};

export const viewport = {
  width: "device-width", initialScale: 1, maximumScale: 1,
  userScalable: false, viewportFit: "cover", themeColor: "#58baf0",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
