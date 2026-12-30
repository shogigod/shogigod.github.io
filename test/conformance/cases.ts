// Conformance cases: expectations from the rules of shogi and the
// canonical permalink forms, kept as data apart from the runner.
// Split by kind; no file over 300 lines.

import { cases as illegal } from "./illegal";
import { cases as kifuA } from "./kifu-1";
import { cases as kifuB } from "./kifu-2";
import { cases as p0 } from "./positions-a-1";
import { cases as p1 } from "./positions-a-2";
import { cases as p2 } from "./positions-a-3";
import { cases as p3 } from "./positions-b-1";
import { cases as p4 } from "./positions-b-2";
import { cases as p5 } from "./positions-b-3";
import { cases as p6 } from "./positions-c-1";
import { cases as p7 } from "./positions-c-2";
import { cases as p8 } from "./positions-c-3";
import { cases as p9 } from "./positions-d-1";
import { cases as p10 } from "./positions-d-2";
import { cases as rejected } from "./rejected";
import type { IllegalPositionCase, KifuCase, PositionCase, RejectedInputCase } from "./types";

export type { IllegalPositionCase, KifuCase, PositionCase, RejectedInputCase };

export const positionCases: readonly PositionCase[] = [
  ...p0,
  ...p1,
  ...p2,
  ...p3,
  ...p4,
  ...p5,
  ...p6,
  ...p7,
  ...p8,
  ...p9,
  ...p10,
];
export const illegalPositionCases: readonly IllegalPositionCase[] = illegal;
export const rejectedInputCases: readonly RejectedInputCase[] = rejected;
export const kifuCases: readonly KifuCase[] = [...kifuA, ...kifuB];
