import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

const transformersFont = localFont({
  src: "./fonts/transformers.ttf",
  variable: "--font-transformers",
  display: "swap",
});

const satoshiFont = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata = {
  title: "QuestLog",
  description: "Your Gaming Life, Forever",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      
      <body className={`${transformersFont.variable} ${satoshiFont.variable} font-satoshi bg-black text-white antialiased overflow-x-hidden w-full`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}