import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shogi",
  description: "Shogi board and legal moves for every position.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* Hide the static initial position until the query position renders. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(location.search)document.body.style.visibility='hidden'",
          }}
        />
        {children}
      </body>
    </html>
  );
}
