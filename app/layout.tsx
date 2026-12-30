import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shogi",
  description: "Shogi board and legal moves for every position.",
};

// Every koma graphic, preloaded so the promotion dialog never
// waits for a promoted piece image.
const KOMA_FILES = [
  "/koma/+B.svg",
  "/koma/+B1.svg",
  "/koma/+L.svg",
  "/koma/+L1.svg",
  "/koma/+N.svg",
  "/koma/+N1.svg",
  "/koma/+P.svg",
  "/koma/+P1.svg",
  "/koma/+R.svg",
  "/koma/+R1.svg",
  "/koma/+S.svg",
  "/koma/+S1.svg",
  "/koma/B.svg",
  "/koma/B1.svg",
  "/koma/G.svg",
  "/koma/G1.svg",
  "/koma/K.svg",
  "/koma/K1.svg",
  "/koma/L.svg",
  "/koma/L1.svg",
  "/koma/N.svg",
  "/koma/N1.svg",
  "/koma/P.svg",
  "/koma/P1.svg",
  "/koma/R.svg",
  "/koma/R1.svg",
  "/koma/S.svg",
  "/koma/S1.svg",
];

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {KOMA_FILES.map((href) => (
          <link key={href} rel="preload" as="image" href={href} />
        ))}
      </head>
      <body>
        {/* Hide the static initial position until the query position renders. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "if(location.search)document.body.style.visibility='hidden'",
          }}
        />
        {children}
      </body>
    </html>
  );
}
