import type { Metadata } from "next";
import localFont from 'next/font/local';
import "./globals.css";
import { Agentation } from 'agentation';

const wiseSans = localFont({
  src: '../../public/fonts/WiseSans-Heavy.woff2',
  variable: '--font-wise',
  weight: '800',
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: "Wise Design Demos",
  description: "Wise Demos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={wiseSans.variable}>
      <head>
        <link rel="preload" href="/illos/confetti-personal.png" as="image" />
      </head>
      <body className="antialiased">
        {children}
        <Agentation />
      </body>
    </html>
  );
}