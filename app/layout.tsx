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
  "/koma/+B.png",
  "/koma/+B1.png",
  "/koma/+L.png",
  "/koma/+L1.png",
  "/koma/+N.png",
  "/koma/+N1.png",
  "/koma/+P.png",
  "/koma/+P1.png",
  "/koma/+R.png",
  "/koma/+R1.png",
  "/koma/+S.png",
  "/koma/+S1.png",
  "/koma/B.png",
  "/koma/B1.png",
  "/koma/G.png",
  "/koma/G1.png",
  "/koma/K.png",
  "/koma/K1.png",
  "/koma/L.png",
  "/koma/L1.png",
  "/koma/N.png",
  "/koma/N1.png",
  "/koma/P.png",
  "/koma/P1.png",
  "/koma/R.png",
  "/koma/R1.png",
  "/koma/S.png",
  "/koma/S1.png",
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
