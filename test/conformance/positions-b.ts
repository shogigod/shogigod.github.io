// Conformance position cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // A tokin on the last rank is not a dead piece: it still
    // steps sideways and straight back as gold (never the
    // backward diagonals), three moves from 5一.
    name: "tokin on the last rank still moves as gold",
    sfen: "k3+P4/9/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 8,
    legalIncludes: ["5a4a", "5a6a", "5a5b"],
    legalExcludes: ["5a4b", "5a6b"],
    attackedSquares: [8, 3],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // A promoted knight on the last rank is likewise alive.
    name: "promoted knight on the last rank still moves as gold",
    sfen: "k3+N4/9/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 8,
    legalIncludes: ["5a4a", "5a6a", "5a5b"],
    legalExcludes: ["5a4b", "5a6b"],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // A promoted lance on the second rank keeps all six gold
    // steps, including straight forward to the last rank.
    name: "promoted lance on the second rank keeps every gold step",
    sfen: "k8/4+L4/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 11,
    legalIncludes: ["5b4a", "5b5a", "5b6a", "5b4b", "5b6b", "5b5c"],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // Diagonal pin: the gold on 6八 shields the king from the
    // bishop on 9五, so only the step that stays on that
    // diagonal (6八 to 7七) is legal beside the king steps.
    name: "pin: a shielding gold may only move along the bishop diagonal",
    sfen: "8k/9/9/9/b8/9/9/3G5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i", "6h7g"],
  },
  {
    // A knight shielding its king from a rook can never move:
    // both jumps leave the 5 file and uncover the rook.
    name: "pin: a shielding knight may not jump away",
    sfen: "4r3k/9/9/9/9/9/9/4N4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i"],
  },
  {
    // Knight check cannot be blocked, and a drop cannot capture
    // the knight: with a gold in hand the only answers are the
    // five king steps, none of which the knight on 4七 covers
    // (it attacks 3九 and the king's own 5九).
    name: "knight check is answered by a king step only",
    sfen: "8k/9/9/9/9/9/5n3/9/4K4 b G",
    status: "check",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i"],
    kingInCheck: [true, false],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Drops land only on empty squares: a gold in hand with the
    // kings alone drops on any of the 79 empty squares, five of
    // them giving check around the king on 5一 (4一, 6一, 4二,
    // 5二, 6二). Drops do not count as attacked squares.
    name: "derived: gold drop onto any empty square",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b G",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["G*5e", "G*5b"],
    legalExcludes: ["G*5a", "G*5i"],
    checkingSet: ["G*4a", "G*4b", "G*5b", "G*6a", "G*6b"],
    capturingSet: [],
    material: [6, 0],
    declarationPoints: [1, 0],
    attackedSquares: [5, 5],
    handCounts: [1, 0],
    hands: "G",
    moveKinds: { captures: 0, checks: 5, promotions: 0, drops: 79 },
  },
  {
    // Nifu counts unpromoted pawns only, so a pawn may be
    // dropped on the 7 file beside a tokin; the last rank stays
    // dead for the drop.
    name: "pawn drop beside a tokin on the same file is legal",
    sfen: "4k4/9/9/9/9/9/9/9/2+P1K4 b P",
    legalIncludes: ["P*7e", "P*7b"],
    legalExcludes: ["P*7a"],
  },
  {
    // Declaration points count board pieces in the opponent
    // camp as well as hands: sente has rook, bishop and gold in
    // the gote camp (5+5+1) plus a pawn in hand; gote mirrors
    // it in the sente camp with a pawn in hand. Neither king is
    // in a camp and neither is in check.
    name: "derived: declaration points count camp pieces and hands",
    sfen: "4k4/1BG6/R8/9/9/9/8r/7b1/4K1g2 b Pp",
    status: "normal",
    material: [25, 25],
    declarationPoints: [12, 12],
    handCounts: [1, 1],
    hands: "Pp",
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    pieceCounts: {
      P: [1, 1],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [1, 1],
      B: [1, 1],
      R: [1, 1],
      K: [1, 1],
    },
  },
  {
    // Every promoted kind scores at once: tokin, promoted lance,
    // knight and silver as gold (6 each), horse 12, dragon 14.
    name: "derived: every promoted kind scores",
    sfen: "4k4/9/9/9/+P+L+N+S+B+R3/9/9/9/4K4 b -",
    status: "normal",
    material: [50, 0],
    promotedOnBoard: 6,
    pieceCounts: {
      P: [1, 0],
      L: [1, 0],
      N: [1, 0],
      S: [1, 0],
      G: [0, 0],
      B: [1, 0],
      R: [1, 0],
      K: [1, 1],
    },
  },
  {
    // Entering king for gote: the gote king stands in the sente
    // camp and the rook in hand is five declaration points.
    name: "derived: gote entering king with a rook in hand",
    sfen: "9/9/9/9/9/9/9/9/K3k4 w r",
    material: [0, 10],
    declarationPoints: [0, 5],
    handCounts: [0, 1],
    hands: "r",
    kingInCamp: [false, true],
    rotationSymmetric: false,
  },
  {
    // Uchifuzume binds gote too: the pawn drop on 5八 would mate
    // (both golds defend it, the knight on 5七 covers 4九 and
    // 6九), so it is illegal while pawn drops elsewhere stand.
    name: "uchifuzume: a mating gote pawn drop is illegal",
    sfen: "4k4/9/9/9/9/9/3gng3/9/4K4 w p",
    status: "normal",
    legalIncludes: ["P*5e"],
    legalExcludes: ["P*5h"],
  },
  {
    // Kings two ranks apart: the sente king may not step onto
    // the rank between them, where the gote king attacks every
    // square, so only the five sideways and backward steps stand.
    name: "king may not step next to the opposing king",
    sfen: "9/9/4k4/9/4K4/9/9/9/9 b -",
    status: "normal",
    legalSet: ["5e4e", "5e6e", "5e4f", "5e5f", "5e6f"],
  },
  {
    // A pinned rook keeps the pin line: it slides along the
    // 5 file, promoting or not inside the zone, captures the
    // pinning rook on 5一 giving check along the rank, and the
    // king steps anywhere off the occupied 5九, including 5八
    // behind its own rook.
    name: "pin: a shielding rook captures the pinning rook",
    sfen: "4r2k1/9/9/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5e5a",
      "5e5a+",
      "5e5b",
      "5e5b+",
      "5e5c",
      "5e5c+",
      "5e5d",
      "5e5f",
      "5e5g",
      "5e5h",
      "5i4h",
      "5i5h",
      "5i6h",
      "5i4i",
      "5i6i",
    ],
    checkingIncludes: ["5e5a", "5e5a+"],
    capturingSet: ["5e5a", "5e5a+"],
    successorCanonical: { move: "5e5a", canonical: "4R2k1/9/9/9/9/9/9/9/4K4 w R" },
  },
  {
    // A pinned silver has exactly one move of its own: capturing
    // the pinning bishop on 3七. Every other silver step leaves
    // the diagonal to the king open.
    name: "pin: a shielding silver captures the pinning bishop",
    sfen: "k8/9/9/9/9/9/6b2/5S3/4K4 b -",
    status: "normal",
    legalSet: ["4h3g", "5i4i", "5i5h", "5i6h", "5i6i"],
    capturingSet: ["4h3g"],
    checkingSet: [],
    successorCanonical: { move: "4h3g", canonical: "k8/9/9/9/9/9/6S2/9/4K4 w B" },
  },
  {
    // Double check from rook and knight: no block or capture
    // answers both, so the king steps off the 5 file to a square
    // neither attacker covers.
    name: "double check by rook and knight is answered by a king step only",
    sfen: "k3r4/9/9/9/9/9/5n3/9/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i"],
  },
  {
    // A pawn capturing on the last rank promotes, and the
    // captured silver enters the hand unpromoted.
    name: "promotion capture puts the captured piece in hand",
    sfen: "2s1k4/2P6/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
    capturingSet: ["7b7a+"],
    successorCanonical: { move: "7b7a+", canonical: "2+P1k4/9/9/9/9/9/9/9/4K4 w S" },
  },
  {
    // Uchifuzume exception: the pawn drop on 5二 would mate as
    // in the first case, but the gote gold on 4二 can capture
    // the dropped pawn, so the drop is legal and only checks.
    name: "uchifuzume: a pawn drop the opponent can capture is legal",
    sfen: "4k4/5g3/3GNG3/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5b"],
    checkingIncludes: ["P*5b"],
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Discovered check on a diagonal: the gold on 5五 shields
    // the gote king on 9一 from the bishop on 1九. Every gold
    // step except 6四, which stays on the diagonal, uncovers
    // the bishop; the bishop itself stops at the gold.
    name: "discovered check: leaving the bishop diagonal gives check",
    sfen: "k8/9/9/9/4G4/9/9/9/4K3B b -",
    status: "normal",
    legalIncludes: ["5e6d", "1i4f"],
    legalExcludes: ["1i5e"],
    checkingSet: ["5e4d", "5e5d", "5e4e", "5e6e", "5e5f"],
  },
  {
    // Bishop check along the diagonal 1五-5九 is answered only
    // by interposing on 3七 or 4八, or by a king step; 4八 is
    // on the diagonal, so the king may not step there.
    name: "bishop check is answered by interposition or a king step only",
    sfen: "k8/9/9/9/8b/9/5G3/9/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6h", "5i6i", "4g3g", "4g4h"],
  },
  {
    // A lance pins like a rook along its file: the gold on 5八
    // shields the king from the lance on 5一, so its only move
    // is straight forward along the file.
    name: "pin: a shielding gold may only move along the lance file",
    sfen: "4l3k/9/9/9/9/9/9/4G4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i", "5h5g"],
  },
  {
    // Knight check cannot be blocked, but the checking knight
    // on 4七 can be captured by the gold on 5八; every other
    // answer is a king step.
    name: "knight check is answered by capturing the knight or a king step",
    sfen: "k8/9/9/9/9/9/5n3/4G4/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i", "5h4g"],
    capturingSet: ["5h4g"],
    checkingSet: [],
  },
  {
    // Gold never promotes: entering the promotion zone from 5四
    // offers the six gold steps and no promotion variant.
    name: "gold entering the zone never promotes",
    sfen: "4k4/9/9/4G4/9/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 11,
    legalIncludes: ["5d4c", "5d5c", "5d6c", "5d4d", "5d6d", "5d5e"],
    legalExcludes: ["5d4c+", "5d5c+", "5d6c+"],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // A captured horse enters the hand as a bishop, unpromoted.
    // The rook captures on 5三, inside the promotion zone, so
    // promoting and declining are both captures.
    name: "captured horse enters the hand as a bishop",
    sfen: "k8/9/4+b4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w B" },
  },
  {
    // Boundary of the piece set: all eighteen pawns in hand is
    // legal (nineteen is not). Pawn drops fill every square
    // except the dead last rank and the sente king's square:
    // 71 drops, of which only 5二 checks the gote king.
    name: "eighteen pawns in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 18P",
    status: "normal",
    hands: "18P",
    handCounts: [18, 0],
    legalIncludes: ["P*5b"],
    legalExcludes: ["P*5a"],
    checkingIncludes: ["P*5b"],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 71 },
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Gote silver moves toward the 9 rank: from 5五 its forward
    // steps land on the 6 rank and its backward diagonals on
    // the 4 rank, never sideways or straight back.
    name: "gote silver steps toward the 9 rank",
    sfen: "8k/9/9/9/4s4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4d", "5e4f", "5e5f", "5e6d", "5e6f"],
    attackedSquares: [5, 8],
    material: [0, 5],
  },
  {
    // Gote gold likewise: forward is toward the 9 rank, so the
    // straight-back step from 5五 is 5四 and the backward
    // diagonals 4四 and 6四 are never reached.
    name: "gote gold steps toward the 9 rank",
    sfen: "8k/9/9/9/4g4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4e", "5e4f", "5e5d", "5e5f", "5e6e", "5e6f"],
    attackedSquares: [5, 9],
    material: [0, 6],
  },
  {
    // A gote knight on 5六 jumps to 4八 or 6八, the second rank
    // from its last, where an unpromoted knight would have no
    // move: promotion is forced. The promoted knight steps as
    // gold onto the sente king's 5九, so both jumps check.
    name: "gote knight jumps to the second rank, forced promotion checks",
    sfen: "8k/9/9/9/9/4n4/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5f4h+", "5f6h+"],
    legalExcludes: ["5f4h", "5f6h"],
    checkingSet: ["5f4h+", "5f6h+"],
    moveKinds: { captures: 0, checks: 2, promotions: 2, drops: 0 },
  },
  {
    // A gote lance on 5五 slides toward the 9 rank: no promotion
    // to 5六 (outside the zone), optional on 5七 and 5八, and
    // forced on the last rank 5九.
    name: "gote lance slides toward the 9 rank, forced on the last",
    sfen: "8k/9/9/9/4l4/9/9/9/8K w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e5f", "5e5g", "5e5g+", "5e5h", "5e5h+", "5e5i+"],
    legalExcludes: ["5e5f+", "5e5i", "5e5d"],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 3, drops: 0 },
  },
  {
    // Only pawn, lance and knight drops have dead squares: a
    // silver may be dropped on the last rank. With the kings
    // alone it drops on any of the 79 empty squares, checking
    // only from 4二, 5二 and 6二 in front of the gote king.
    name: "silver drop on the last rank is legal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b S",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["S*4a", "S*9a", "S*5b"],
    legalExcludes: ["S*5a", "S*5i"],
    checkingSet: ["S*4b", "S*5b", "S*6b"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 3, promotions: 0, drops: 79 },
  },
  {
    // A rook may also be dropped on the last rank. It checks
    // from every empty square of the king's rank and from the
    // 5 file between the kings: eight plus seven squares.
    name: "rook drop on the last rank is legal and checks along lines",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b R",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["R*9a", "R*5b"],
    legalExcludes: ["R*5a", "R*5i"],
    checkingSet: [
      "R*1a",
      "R*2a",
      "R*3a",
      "R*4a",
      "R*5b",
      "R*5c",
      "R*5d",
      "R*5e",
      "R*5f",
      "R*5g",
      "R*5h",
      "R*6a",
      "R*7a",
      "R*8a",
      "R*9a",
    ],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 15, promotions: 0, drops: 79 },
  },
  {
    // A bishop drop checks only from the king's diagonals:
    // 4二 and 6二, then 3三 and 7三, 2四 and 8四, 1五 and 9五.
    // The drop on 5二, straight in front of the king, is no check.
    name: "bishop drop checks only from the king diagonals",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b B",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["B*9a", "B*5b"],
    legalExcludes: ["B*5a", "B*5i"],
    checkingSet: ["B*1e", "B*2d", "B*3c", "B*4b", "B*6b", "B*7c", "B*8d", "B*9e"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 79 },
  },
  {
    // Silver check from 5八 cannot be blocked. The silver also
    // covers 4九 and 6九, so the king steps to 4八 or captures,
    // and the gold on 6八 captures the checker; nothing else
    // answers the check.
    name: "silver check is answered by capture or a king step only",
    sfen: "8k/9/9/9/9/9/9/3Gs4/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i5h", "6h5h"],
    capturingSet: ["5i5h", "6h5h"],
    kingInCheck: [true, false],
  },
  {
    // Pawn check from 5八 attacks only 5九, so every king step
    // except onto its own gold stands, and the gold on 4八
    // captures the pawn. No interposition exists against a pawn.
    name: "pawn check is answered by capture or a king step only",
    sfen: "8k/9/9/9/9/9/9/4pG3/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6h", "5i6i", "4h5h"],
    capturingSet: ["4h5h", "5i5h"],
    kingInCheck: [true, false],
  },
  {
    // Silver entering the promotion zone from 5四 may promote
    // or decline on each forward step; the backward diagonals
    // to 4五 and 6五 never promote.
    name: "optional promotion: silver entering the zone may decline",
    sfen: "8k/9/9/4S4/9/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5d4c",
      "5d4c+",
      "5d4e",
      "5d5c",
      "5d5c+",
      "5d6c",
      "5d6c+",
      "5d6e",
    ],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 3, drops: 0 },
  },
  {
    // A bishop already inside the zone may promote or decline
    // whether it stays inside (5二 to 4一) or steps back out
    // (5二 to 3四); it never moves orthogonally.
    name: "optional promotion: bishop inside the zone may decline",
    sfen: "k8/4B4/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5b4a", "5b4a+", "5b6a", "5b6a+", "5b3d", "5b3d+", "5b7d", "5b7d+"],
    legalExcludes: ["5b5a", "5b5c", "5b4b", "5b6b"],
  },
  {
    // Capturing a promoted silver, lance or knight puts the
    // plain piece in hand, exactly as with tokin, horse and
    // dragon. The rook captures on 5三 inside the zone, so
    // promoting and declining are both captures.
    name: "captured promoted silver enters the hand as a silver",
    sfen: "k8/9/4+s4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w S" },
  },
  {
    name: "captured promoted lance enters the hand as a lance",
    sfen: "k8/9/4+l4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w L" },
  },
  {
    name: "captured promoted knight enters the hand as a knight",
    sfen: "k8/9/4+n4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w N" },
  },
  {
    // The checking rook on 5八 covers the whole 8 rank, so the
    // king captures it or steps sideways on the 9 rank.
    name: "king captures an undefended checking rook",
    sfen: "8k/9/9/9/9/9/9/4r4/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6i"],
    capturingSet: ["5i5h"],
  },
  {
    // The same rook defended by the gold on 4七: capturing it
    // would step into the gold's attack, so only the sideways
    // king steps on the 9 rank remain.
    name: "king may not capture a defended checking rook",
    sfen: "8k/9/9/9/9/9/5g3/4r4/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i6i"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Boundary of the piece set across both hands: all four
    // golds split two and two is legal. Sente drops a gold on
    // any of the 79 empty squares, five of them checking.
    name: "four golds split between the hands is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2G2g",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b 2G2g",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: ["G*4a", "G*4b", "G*5b", "G*6a", "G*6b"],
    material: [12, 12],
    handCounts: [2, 2],
    hands: "2G2g",
    moveKinds: { captures: 0, checks: 5, promotions: 0, drops: 79 },
  },
  {
    // A bishop shielding its king from a rook can never move:
    // every diagonal step leaves the 5 file and uncovers the
    // rook on 5一, so only the king steps off the file.
    name: "pin: a shielding bishop may not leave the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4B4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i"],
  },
  {
    // A rook shielding its king from a bishop can never move
    // either: every orthogonal step leaves the diagonal from
    // 9五 through 6八 to 5九. The king steps anywhere except
    // onto its own rook.
    name: "pin: a shielding rook may not leave the bishop diagonal",
    sfen: "8k/9/9/9/b8/9/9/3R5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i"],
  },
  {
    // Horse check from 5八: the horse covers every neighbouring
    // square of the king (diagonals 4九 and 6九, orthogonal
    // steps 4八 and 6八), so capturing it is the only move, and
    // the captured horse enters the hand as a bishop.
    name: "horse check is answered by capturing the horse only",
    sfen: "8k/9/9/9/9/9/9/4+b4/4K4 b -",
    status: "check",
    legalSet: ["5i5h"],
    capturingSet: ["5i5h"],
    successorCanonical: { move: "5i5h", canonical: "8k/9/9/9/9/9/9/4K4/9 w B" },
  },
  {
    // Dragon check from 5八 likewise covers the whole 8 rank
    // and both backward diagonals, so the king must capture it
    // and holds a plain rook afterwards.
    name: "dragon check is answered by capturing the dragon only",
    sfen: "8k/9/9/9/9/9/9/4+r4/4K4 b -",
    status: "check",
    legalSet: ["5i5h"],
    capturingSet: ["5i5h"],
    successorCanonical: { move: "5i5h", canonical: "8k/9/9/9/9/9/9/4K4/9 w R" },
  },
  {
    // A gote pawn steps toward the 9 rank only: from 5五 the
    // single move is 5六, never sideways or back to 5四.
    name: "gote pawn steps toward the 9 rank only",
    sfen: "8k/9/9/9/4p4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e5f"],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // A gote tokin moves exactly as a gote gold: forward is
    // toward the 9 rank, so the backward diagonals 4四 and
    // 6四 are never reached from 5五.
    name: "gote tokin moves exactly as gote gold",
    sfen: "8k/9/9/9/4+p4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4e", "5e4f", "5e5d", "5e5f", "5e6e", "5e6f"],
    checkingSet: [],
  },
  {
    // A gote horse on 5五 slides on every diagonal and steps
    // orthogonally; its own king on 1一 blocks that diagonal
    // at 2二. It checks only from 3七 and 7七, down the
    // diagonals through 4八 and 6八 onto 5九.
    name: "gote horse moves as bishop plus an orthogonal step",
    sfen: "8k/9/9/9/4+b4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: [
      "1a1b",
      "1a2a",
      "1a2b",
      "5e1i",
      "5e2b",
      "5e2h",
      "5e3c",
      "5e3g",
      "5e4d",
      "5e4e",
      "5e4f",
      "5e5d",
      "5e5f",
      "5e6d",
      "5e6e",
      "5e6f",
      "5e7c",
      "5e7g",
      "5e8b",
      "5e8h",
      "5e9a",
      "5e9i",
    ],
    checkingSet: ["5e3g", "5e7g"],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // A gote dragon on 5五 slides orthogonally and steps
    // diagonally. It checks only by landing on the sente
    // king's file (1五) or rank (5九).
    name: "gote dragon moves as rook plus a diagonal step",
    sfen: "k8/9/9/9/4+r4/9/9/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5e1e",
      "5e2e",
      "5e3e",
      "5e4d",
      "5e4e",
      "5e4f",
      "5e5a",
      "5e5b",
      "5e5c",
      "5e5d",
      "5e5f",
      "5e5g",
      "5e5h",
      "5e5i",
      "5e6d",
      "5e6e",
      "5e6f",
      "5e7e",
      "5e8e",
      "5e9e",
    ],
    checkingSet: ["5e1e", "5e5i"],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // A gote bishop already inside its promotion zone on 5七
    // may promote or decline on every move, including the
    // moves back out of the zone to the 6 rank and beyond.
    // From 4六 it checks down the diagonal through 3七 and
    // 2八 onto the king on 1九, promoted or not.
    name: "optional promotion: gote bishop inside the zone may decline",
    sfen: "k8/9/9/9/9/9/4b4/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5g1c",
      "5g1c+",
      "5g2d",
      "5g2d+",
      "5g3e",
      "5g3e+",
      "5g3i",
      "5g3i+",
      "5g4f",
      "5g4f+",
      "5g4h",
      "5g4h+",
      "5g6f",
      "5g6f+",
      "5g6h",
      "5g6h+",
      "5g7e",
      "5g7e+",
      "5g7i",
      "5g7i+",
      "5g8d",
      "5g8d+",
      "5g9c",
      "5g9c+",
    ],
    checkingSet: ["5g4f", "5g4f+"],
    moveKinds: { captures: 0, checks: 2, promotions: 12, drops: 0 },
  },
  {
    // A gote rook on 5六 promotes optionally only on entering
    // the zone (5七 to 5九); along the 6 rank and back up the
    // file it never promotes. It checks from 1六 down the
    // king's file and from 5九 along the king's rank.
    name: "optional promotion: gote rook entering the zone may decline",
    sfen: "k8/9/9/9/9/4r4/9/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5f1f",
      "5f2f",
      "5f3f",
      "5f4f",
      "5f5a",
      "5f5b",
      "5f5c",
      "5f5d",
      "5f5e",
      "5f5g",
      "5f5g+",
      "5f5h",
      "5f5h+",
      "5f5i",
      "5f5i+",
      "5f6f",
      "5f7f",
      "5f8f",
      "5f9f",
    ],
    checkingSet: ["5f1f", "5f5i", "5f5i+"],
    moveKinds: { captures: 0, checks: 3, promotions: 3, drops: 0 },
  },
  {
    // The gote pawn on 4八 attacks only 4九, so the king may
    // capture it or step anywhere except 4九, and holds the
    // pawn afterwards.
    name: "king captures an undefended pawn that is not checking",
    sfen: "8k/9/9/9/9/9/9/5p3/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i5h", "5i6h", "5i6i"],
    capturingSet: ["5i4h"],
    successorCanonical: { move: "5i4h", canonical: "8k/9/9/9/9/9/9/5K3/9 w P" },
  },
  {
    // A pawn shielding its king from a rook on the same file
    // may only step forward along the file; the king steps
    // off the file.
    name: "pin: a shielding pawn may only step along the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4P4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "5h5g"],
    checkingSet: [],
  },
  {
    // A lance shielding its king from a rook slides up the
    // file and captures the rook on the last rank, where
    // promotion is forced; inside the zone it may decline.
    // The king may also step to 5八, still behind the lance.
    name: "pin: a shielding lance captures the pinning rook promoted",
    sfen: "4r3k/9/9/9/4L4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5e5a+",
      "5e5b",
      "5e5b+",
      "5e5c",
      "5e5c+",
      "5e5d",
    ],
    legalExcludes: ["5e5a", "5e5d+"],
    capturingSet: ["5e5a+"],
    checkingSet: [],
  },
];
