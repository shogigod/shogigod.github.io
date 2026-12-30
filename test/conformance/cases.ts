// Conformance cases: expectations from the rules of shogi and the
// canonical permalink forms, kept as data apart from the runner.
// Split by kind; position cases in three parts.

import { cases as illegal } from "./illegal";
import { cases as kifu } from "./kifu";
import { cases as positionsA } from "./positions-a";
import { cases as positionsB } from "./positions-b";
import { cases as positionsC } from "./positions-c";
import { cases as rejected } from "./rejected";
import type { IllegalPositionCase, KifuCase, PositionCase, RejectedInputCase } from "./types";

export type { IllegalPositionCase, KifuCase, PositionCase, RejectedInputCase };

export const positionCases: readonly PositionCase[] = [...positionsA, ...positionsB, ...positionsC];
export const illegalPositionCases: readonly IllegalPositionCase[] = illegal;
export const rejectedInputCases: readonly RejectedInputCase[] = rejected;
export const kifuCases: readonly KifuCase[] = kifu;
