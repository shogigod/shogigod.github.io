"use client";

// Legal move list; font shrinks to fit instead of scrolling.

import { useLayoutEffect, useRef } from "react";
import type { ShogiData } from "../src/shogi";
import { successorHref } from "./board";

// Legal moves link to the resulting position.
export function LegalMoves({
  data: d,
  movesBase,
  lang,
  navigate,
}: {
  data: ShogiData;
  movesBase: string | null;
  lang: string;
  navigate: (href: string) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  // Shrink only the list font until every move fits without scrolling.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list === null) return;
    function fit(): void {
      if (list === null) return;
      let size = 16;
      list.style.fontSize = `${size}px`;
      while (size > 6 && list.scrollHeight > list.clientHeight) {
        size -= 0.5;
        list.style.fontSize = `${size}px`;
      }
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(list);
    return () => observer.disconnect();
  }, [d, lang]);
  return (
    <ul className="moves" ref={listRef}>
      {d.legalMoveSuccessors.map((move) => (
        <li key={move.move}>
          <a
            href={successorHref(move, movesBase, lang)}
            title={move.move}
            onClick={(event) => {
              event.preventDefault();
              navigate(successorHref(move, movesBase, lang));
            }}
          >
            {`${d.sideToMove === "sente" ? "☗" : "☖"}${lang === "ja" ? move.japanese : move.token}`}
          </a>
        </li>
      ))}
    </ul>
  );
}
