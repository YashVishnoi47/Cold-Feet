import "./globals.css";

export const metadata = {
  title: "Cold Feet",
  description: "Choose a snowman and race across a winter wonderland.",
};

export const viewport = {
  width: "device-width", initialScale: 1, maximumScale: 1,
  userScalable: false, viewportFit: "cover", themeColor: "#58baf0",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
