/**
 * Pure JS exact rules & legal move engine for 2-player 16-card Paodekuai.
 * Zero DOM dependencies — runs identically in browsers and Node.js.
 */

export const RANK_NAMES = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
export const NUM_RANKS = 13;
export const RANK_A = 11;
export const RANK_TWO = 12;
export const MAX_SEQ_RANK = 11; // 3..A inclusive; 2 is excluded from sequences & pairs

export const DECK_COUNTS = Object.freeze([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 1]);
export const EMPTY_HAND = Object.freeze(new Array(NUM_RANKS).fill(0));

export const TOTAL_CARDS = 48;
export const HAND_SIZE = 16;
export const DEAD_PILE_SIZE = 16;
export const BOMB_SCORE = 10;
export const MATCH_ROUNDS = 18;

export const SUIT_SYM = Object.freeze({ S: "♠", H: "♥", C: "♣", D: "♦" });
export const SUIT_ORDER = Object.freeze({ S: 0, H: 1, C: 2, D: 3 });

export const MoveType = Object.freeze({
  PASS: 0,
  SINGLE: 1,
  PAIR: 2,
  STRAIGHT: 3,
  CONSECUTIVE_PAIRS: 4,
  TRIPLE_WITH_TWO: 5,
  AIRPLANE: 6,
  FOUR_WITH_THREE: 7,
  BOMB: 8,
});

export const PASS_MOVE = Object.freeze({
  move_type: MoveType.PASS,
  main_rank: -1,
  length: 0,
  cards: EMPTY_HAND.slice(),
  total_cards: 0,
  is_tail: false,
});

function sumCounts(counts) {
  let s = 0;
  for (let i = 0; i < NUM_RANKS; i++) s += counts[i];
  return s;
}

function countsEqual(a, b) {
  for (let i = 0; i < NUM_RANKS; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function singleRankCards(rank, count) {
  const c = new Array(NUM_RANKS).fill(0);
  c[rank] = count;
  return c;
}

function addWingToBase(base, wing) {
  const out = new Array(NUM_RANKS);
  for (let i = 0; i < NUM_RANKS; i++) {
    out[i] = base[i] + wing[i];
  }
  return out;
}

export function cardsToCounts(cards) {
  const counts = new Array(NUM_RANKS).fill(0);
  for (const c of cards || []) {
    const rank = Array.isArray(c) ? c[0] : c.rank;
    if (rank >= 0 && rank < NUM_RANKS) {
      counts[rank] += 1;
    }
  }
  return counts;
}

export function sortCardsDesc(cards) {
  return [...(cards || [])].sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    return (SUIT_ORDER[a.suit] ?? 9) - (SUIT_ORDER[b.suit] ?? 9);
  });
}

function genWingMultisets(avail, k) {
  if (k === 0) return [new Array(NUM_RANKS).fill(0)];

  const nzRanks = [];
  const nzCounts = [];
  for (let r = 0; r < NUM_RANKS; r++) {
    if (avail[r] > 0) {
      nzRanks.push(r);
      nzCounts.push(avail[r]);
    }
  }
  const n = nzRanks.length;

  if (k === 1) {
    const results = [];
    for (let i = 0; i < n; i++) {
      const w = new Array(NUM_RANKS).fill(0);
      w[nzRanks[i]] = 1;
      results.push(w);
    }
    return results;
  }

  if (k === 2) {
    const results = [];
    for (let i = 0; i < n; i++) {
      const r1 = nzRanks[i];
      if (nzCounts[i] >= 2) {
        const w = new Array(NUM_RANKS).fill(0);
        w[r1] = 2;
        results.push(w);
      }
      for (let j = i + 1; j < n; j++) {
        const w = new Array(NUM_RANKS).fill(0);
        w[r1] = 1;
        w[nzRanks[j]] = 1;
        results.push(w);
      }
    }
    return results;
  }

  const suffix = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    suffix[i] = suffix[i + 1] + nzCounts[i];
  }
  if (suffix[0] < k) return [];
  if (suffix[0] === k) return [avail.slice()];

  const results = [];
  const cur = new Array(NUM_RANKS).fill(0);

  function dfs(idx, remaining) {
    if (remaining === 0) {
      results.push(cur.slice());
      return;
    }
    if (idx === n || suffix[idx] < remaining) return;
    if (suffix[idx] === remaining) {
      for (let j = idx; j < n; j++) {
        cur[nzRanks[j]] = nzCounts[j];
      }
      results.push(cur.slice());
      for (let j = idx; j < n; j++) {
        cur[nzRanks[j]] = 0;
      }
      return;
    }

    const r = nzRanks[idx];
    const maxTake = nzCounts[idx] < remaining ? nzCounts[idx] : remaining;
    for (let take = maxTake; take >= 0; take--) {
      cur[r] = take;
      dfs(idx + 1, remaining - take);
    }
    cur[r] = 0;
  }

  dfs(0, k);
  return results;
}

function genSingles(hand, minRankExclusive, oppHandSize, out) {
  if (oppHandSize === 1) {
    let maxRank = -1;
    for (let r = NUM_RANKS - 1; r >= 0; r--) {
      if (hand[r] > 0) {
        maxRank = r;
        break;
      }
    }
    if (maxRank > minRankExclusive) {
      out.push({
        move_type: MoveType.SINGLE,
        main_rank: maxRank,
        length: 1,
        cards: singleRankCards(maxRank, 1),
        total_cards: 1,
        is_tail: false,
      });
    }
    return;
  }

  for (let r = minRankExclusive + 1; r < NUM_RANKS; r++) {
    if (hand[r] >= 1) {
      out.push({
        move_type: MoveType.SINGLE,
        main_rank: r,
        length: 1,
        cards: singleRankCards(r, 1),
        total_cards: 1,
        is_tail: false,
      });
    }
  }
}

function genPairs(hand, minRankExclusive, out) {
  for (let r = minRankExclusive + 1; r <= MAX_SEQ_RANK; r++) {
    if (hand[r] >= 2) {
      out.push({
        move_type: MoveType.PAIR,
        main_rank: r,
        length: 1,
        cards: singleRankCards(r, 2),
        total_cards: 2,
        is_tail: false,
      });
    }
  }
}

function genStraights(hand, fixedLen, minStartExclusive, out) {
  const maxRank = MAX_SEQ_RANK + 1; // 12 (ranks 0..11)
  if (fixedLen !== null && fixedLen !== undefined) {
    if (fixedLen < 5 || fixedLen > maxRank) return;
    for (let start = minStartExclusive + 1; start <= maxRank - fixedLen; start++) {
      let ok = true;
      for (let r = start; r < start + fixedLen; r++) {
        if (hand[r] < 1) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const cards = new Array(NUM_RANKS).fill(0);
        for (let r = start; r < start + fixedLen; r++) cards[r] = 1;
        out.push({
          move_type: MoveType.STRAIGHT,
          main_rank: start,
          length: fixedLen,
          cards,
          total_cards: fixedLen,
          is_tail: false,
        });
      }
    }
    return;
  }

  for (let start = 0; start < maxRank; start++) {
    if (hand[start] < 1) continue;
    let end = start;
    while (end < maxRank && hand[end] >= 1) {
      const length = end - start + 1;
      if (length >= 5) {
        const cards = new Array(NUM_RANKS).fill(0);
        for (let r = start; r <= end; r++) cards[r] = 1;
        out.push({
          move_type: MoveType.STRAIGHT,
          main_rank: start,
          length,
          cards,
          total_cards: length,
          is_tail: false,
        });
      }
      end += 1;
    }
  }
}

function genConsecutivePairs(hand, fixedLen, minStartExclusive, out) {
  const maxRank = MAX_SEQ_RANK + 1; // 12 (ranks 0..11)
  if (fixedLen !== null && fixedLen !== undefined) {
    if (fixedLen < 2 || fixedLen > maxRank) return;
    for (let start = minStartExclusive + 1; start <= maxRank - fixedLen; start++) {
      let ok = true;
      for (let r = start; r < start + fixedLen; r++) {
        if (hand[r] < 2) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const cards = new Array(NUM_RANKS).fill(0);
        for (let r = start; r < start + fixedLen; r++) cards[r] = 2;
        out.push({
          move_type: MoveType.CONSECUTIVE_PAIRS,
          main_rank: start,
          length: fixedLen,
          cards,
          total_cards: fixedLen * 2,
          is_tail: false,
        });
      }
    }
    return;
  }

  for (let start = 0; start < maxRank; start++) {
    if (hand[start] < 2) continue;
    let end = start;
    while (end < maxRank && hand[end] >= 2) {
      const length = end - start + 1;
      if (length >= 2) {
        const cards = new Array(NUM_RANKS).fill(0);
        for (let r = start; r <= end; r++) cards[r] = 2;
        out.push({
          move_type: MoveType.CONSECUTIVE_PAIRS,
          main_rank: start,
          length,
          cards,
          total_cards: length * 2,
          is_tail: false,
        });
      }
      end += 1;
    }
  }
}

function genTripleWithTwo(hand, handSize, minRankExclusive, out) {
  for (let r = minRankExclusive + 1; r <= MAX_SEQ_RANK; r++) {
    if (hand[r] < 3) continue;
    const otherCount = handSize - hand[r];
    const base = new Array(NUM_RANKS).fill(0);
    base[r] = 3;

    if (otherCount >= 2) {
      const avail = hand.slice();
      avail[r] = 0;
      for (const wing of genWingMultisets(avail, 2)) {
        out.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards: addWingToBase(base, wing),
          total_cards: 5,
          is_tail: false,
        });
      }
    }

    // Tail-clear 3+0 or 3+1 only when emptying the whole hand and main count is 3.
    // Bare AAA (3 cards total) is ALWAYS BOMB(11), never TRIPLE_WITH_TWO.
    if (hand[r] === 3 && (handSize === 3 || handSize === 4)) {
      const numWings = handSize - 3;
      if (numWings === 0) {
        if (r === RANK_A) continue;
        out.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards: base.slice(),
          total_cards: 3,
          is_tail: true,
        });
      } else {
        const avail = hand.slice();
        avail[r] = 0;
        for (const wing of genWingMultisets(avail, 1)) {
          out.push({
            move_type: MoveType.TRIPLE_WITH_TWO,
            main_rank: r,
            length: 1,
            cards: addWingToBase(base, wing),
            total_cards: 4,
            is_tail: true,
          });
        }
      }
    }
  }
}

function genAirplanes(hand, handSize, fixedLen, minStartExclusive, out) {
  const maxRank = MAX_SEQ_RANK + 1; // 12 (includes KKKAAA)

  function emitFor(start, length) {
    const base = new Array(NUM_RANKS).fill(0);
    let mainHandSum = 0;
    for (let r = start; r < start + length; r++) {
      base[r] = 3;
      mainHandSum += hand[r];
    }
    const neededWings = 2 * length;
    const otherCount = handSize - mainHandSum;

    const avail = hand.slice();
    for (let r = start; r < start + length; r++) avail[r] = 0;

    if (otherCount >= neededWings) {
      for (const wing of genWingMultisets(avail, neededWings)) {
        out.push({
          move_type: MoveType.AIRPLANE,
          main_rank: start,
          length,
          cards: addWingToBase(base, wing),
          total_cards: 3 * length + neededWings,
          is_tail: false,
        });
      }
    } else if (mainHandSum === 3 * length && otherCount >= 0 && otherCount < neededWings) {
      out.push({
        move_type: MoveType.AIRPLANE,
        main_rank: start,
        length,
        cards: addWingToBase(base, avail),
        total_cards: handSize,
        is_tail: true,
      });
    }
  }

  if (fixedLen !== null && fixedLen !== undefined) {
    if (fixedLen < 2 || fixedLen > maxRank) return;
    for (let start = minStartExclusive + 1; start <= maxRank - fixedLen; start++) {
      let ok = true;
      for (let r = start; r < start + fixedLen; r++) {
        if (hand[r] < 3) {
          ok = false;
          break;
        }
      }
      if (ok) emitFor(start, fixedLen);
    }
    return;
  }

  for (let start = 0; start < maxRank; start++) {
    if (hand[start] < 3) continue;
    let end = start;
    while (end < maxRank && hand[end] >= 3) {
      const length = end - start + 1;
      if (length >= 2) emitFor(start, length);
      end += 1;
    }
  }
}

function genFourWithThree(hand, handSize, minRankExclusive, out) {
  for (let r = minRankExclusive + 1; r < RANK_A; r++) {
    if (hand[r] !== 4) continue;
    const otherCount = handSize - 4;
    if (otherCount === 0) continue; // Bare 4-of-a-kind is BOMB.

    const base = new Array(NUM_RANKS).fill(0);
    base[r] = 4;
    const avail = hand.slice();
    avail[r] = 0;

    if (otherCount >= 3) {
      for (const wing of genWingMultisets(avail, 3)) {
        out.push({
          move_type: MoveType.FOUR_WITH_THREE,
          main_rank: r,
          length: 1,
          cards: addWingToBase(base, wing),
          total_cards: 7,
          is_tail: false,
        });
      }
    } else if (otherCount === 1 || otherCount === 2) {
      out.push({
        move_type: MoveType.FOUR_WITH_THREE,
        main_rank: r,
        length: 1,
        cards: addWingToBase(base, avail),
        total_cards: handSize,
        is_tail: true,
      });
    }
  }
}

function genBombs(hand, minRankExclusive, out) {
  for (let r = minRankExclusive + 1; r < RANK_A; r++) {
    if (hand[r] === 4) {
      out.push({
        move_type: MoveType.BOMB,
        main_rank: r,
        length: 1,
        cards: singleRankCards(r, 4),
        total_cards: 4,
        is_tail: false,
      });
    }
  }
  if (RANK_A > minRankExclusive && hand[RANK_A] === 3) {
    out.push({
      move_type: MoveType.BOMB,
      main_rank: RANK_A,
      length: 1,
      cards: singleRankCards(RANK_A, 3),
      total_cards: 3,
      is_tail: false,
    });
  }
}

/**
 * Exact 1:1 port of Python `generate_legal_moves(hand, last_move, opp_hand_size)`.
 */
export function generateLegalMoves(hand, lastMove, oppHandSize) {
  const handSize = sumCounts(hand);
  if (handSize === 0) return [];

  const moves = [];
  const isLeading = !lastMove || lastMove.move_type === MoveType.PASS;

  if (isLeading) {
    genSingles(hand, -1, oppHandSize, moves);
    genPairs(hand, -1, moves);
    genStraights(hand, null, -1, moves);
    genConsecutivePairs(hand, null, -1, moves);
    genTripleWithTwo(hand, handSize, -1, moves);
    genAirplanes(hand, handSize, null, -1, moves);
    genFourWithThree(hand, handSize, -1, moves);
    genBombs(hand, -1, moves);
    return moves;
  }

  const mt = lastMove.move_type;
  const mr = lastMove.main_rank;
  const ml = lastMove.length;

  if (mt === MoveType.BOMB) {
    genBombs(hand, mr, moves);
  } else {
    if (mt === MoveType.SINGLE) {
      genSingles(hand, mr, oppHandSize, moves);
    } else if (mt === MoveType.PAIR) {
      genPairs(hand, mr, moves);
    } else if (mt === MoveType.STRAIGHT) {
      genStraights(hand, ml, mr, moves);
    } else if (mt === MoveType.CONSECUTIVE_PAIRS) {
      genConsecutivePairs(hand, ml, mr, moves);
    } else if (mt === MoveType.TRIPLE_WITH_TWO) {
      genTripleWithTwo(hand, handSize, mr, moves);
    } else if (mt === MoveType.AIRPLANE) {
      genAirplanes(hand, handSize, ml, mr, moves);
    } else if (mt === MoveType.FOUR_WITH_THREE) {
      genFourWithThree(hand, handSize, mr, moves);
    }
    genBombs(hand, -1, moves);
  }

  if (moves.length === 0) {
    return [{ ...PASS_MOVE, cards: EMPTY_HAND.slice() }];
  }
  return moves;
}

/**
 * Exact match against `generateLegalMoves` interpretations for `playedCounts`.
 */
export function identifyMoves(playedCounts, hand, lastMove, oppHandSize) {
  if (!Array.isArray(playedCounts) || playedCounts.length !== NUM_RANKS) {
    throw new Error(`Expected ${NUM_RANKS} rank counts`);
  }
  return identifyMovesFast(playedCounts, hand, lastMove, oppHandSize);
}

/**
 * Sub-millisecond direct validator matching `generateLegalMoves` identically
 * without enumerating irrelevant wing combinations on every click/drag.
 */
export function identifyMovesFast(playedCounts, hand, lastMove, oppHandSize) {
  const handSize = sumCounts(hand);
  const total = sumCounts(playedCounts);
  if (handSize === 0 || total === 0 || total > handSize) return [];

  // Subset check
  for (let r = 0; r < NUM_RANKS; r++) {
    if (playedCounts[r] < 0 || playedCounts[r] > hand[r]) return [];
  }

  const isLeading = !lastMove || lastMove.move_type === MoveType.PASS;
  const mtLast = isLeading ? -1 : lastMove.move_type;
  const mrLast = isLeading ? -1 : lastMove.main_rank;
  const mlLast = isLeading ? 0 : lastMove.length;

  const matches = [];
  const allowType = (t) => isLeading || (mtLast !== MoveType.BOMB && mtLast === t);

  // Single
  if (total === 1 && allowType(MoveType.SINGLE)) {
    let r = -1;
    for (let i = 0; i < NUM_RANKS; i++) {
      if (playedCounts[i] === 1) {
        r = i;
        break;
      }
    }
    if (r > mrLast) {
      if (oppHandSize === 1) {
        let maxR = -1;
        for (let i = NUM_RANKS - 1; i >= 0; i--) {
          if (hand[i] > 0) {
            maxR = i;
            break;
          }
        }
        if (r === maxR) {
          matches.push({
            move_type: MoveType.SINGLE,
            main_rank: r,
            length: 1,
            cards: playedCounts.slice(),
            total_cards: 1,
            is_tail: false,
          });
        }
      } else {
        matches.push({
          move_type: MoveType.SINGLE,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 1,
          is_tail: false,
        });
      }
    }
  }

  // Pair
  if (total === 2 && allowType(MoveType.PAIR)) {
    for (let r = mrLast + 1; r <= MAX_SEQ_RANK; r++) {
      if (playedCounts[r] === 2) {
        matches.push({
          move_type: MoveType.PAIR,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 2,
          is_tail: false,
        });
        break;
      }
    }
  }

  // Straight (5..12 consecutive ranks in 0..11, count==1)
  if (total >= 5 && total <= 12 && allowType(MoveType.STRAIGHT)) {
    if (isLeading || mlLast === total) {
      let start = -1;
      for (let r = 0; r < NUM_RANKS; r++) {
        if (playedCounts[r] > 0) {
          start = r;
          break;
        }
      }
      if (start > mrLast && start + total <= MAX_SEQ_RANK + 1) {
        let ok = true;
        for (let r = start; r < start + total; r++) {
          if (playedCounts[r] !== 1) {
            ok = false;
            break;
          }
        }
        if (ok) {
          matches.push({
            move_type: MoveType.STRAIGHT,
            main_rank: start,
            length: total,
            cards: playedCounts.slice(),
            total_cards: total,
            is_tail: false,
          });
        }
      }
    }
  }

  // Consecutive pairs (2..12 consecutive ranks in 0..11, count==2)
  if (total >= 4 && total % 2 === 0 && total <= 24 && allowType(MoveType.CONSECUTIVE_PAIRS)) {
    const len = total / 2;
    if (isLeading || mlLast === len) {
      let start = -1;
      for (let r = 0; r < NUM_RANKS; r++) {
        if (playedCounts[r] > 0) {
          start = r;
          break;
        }
      }
      if (start > mrLast && start + len <= MAX_SEQ_RANK + 1) {
        let ok = true;
        for (let r = start; r < start + len; r++) {
          if (playedCounts[r] !== 2) {
            ok = false;
            break;
          }
        }
        if (ok) {
          matches.push({
            move_type: MoveType.CONSECUTIVE_PAIRS,
            main_rank: start,
            length: len,
            cards: playedCounts.slice(),
            total_cards: total,
            is_tail: false,
          });
        }
      }
    }
  }

  // Triple with two (normal 5 cards, or tail-clear 3/4 cards)
  if ((total === 5 || total === 4 || total === 3) && allowType(MoveType.TRIPLE_WITH_TWO)) {
    for (let r = mrLast + 1; r <= MAX_SEQ_RANK; r++) {
      if (hand[r] < 3 || playedCounts[r] !== 3) continue;
      const otherInHand = handSize - hand[r];
      if (total === 5 && otherInHand >= 2) {
        matches.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 5,
          is_tail: false,
        });
      } else if (total === 4 && hand[r] === 3 && handSize === 4) {
        matches.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 4,
          is_tail: true,
        });
      } else if (total === 3 && hand[r] === 3 && handSize === 3 && r !== RANK_A) {
        matches.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 3,
          is_tail: true,
        });
      }
    }
  }

  // Airplane (len >= 2 consecutive triples in 0..11, wings must not include main ranks)
  if (total >= 6 && allowType(MoveType.AIRPLANE)) {
    const maxRank = MAX_SEQ_RANK + 1;
    const minLen = isLeading ? 2 : mlLast;
    const maxLen = isLeading ? Math.min(maxRank, Math.floor(total / 3)) : mlLast;
    if (maxLen >= 2) {
      for (let len = minLen; len <= maxLen; len++) {
        for (let start = mrLast + 1; start <= maxRank - len; start++) {
          let ok = true;
          let mainHandSum = 0;
          for (let r = start; r < start + len; r++) {
            if (hand[r] < 3 || playedCounts[r] !== 3) {
              ok = false;
              break;
            }
            mainHandSum += hand[r];
          }
          if (!ok) continue;
          const neededWings = 2 * len;
          const otherCount = handSize - mainHandSum;
          if (total === 3 * len + neededWings && otherCount >= neededWings) {
            matches.push({
              move_type: MoveType.AIRPLANE,
              main_rank: start,
              length: len,
              cards: playedCounts.slice(),
              total_cards: total,
              is_tail: false,
            });
          } else if (
            mainHandSum === 3 * len &&
            otherCount >= 0 &&
            otherCount < neededWings &&
            total === handSize
          ) {
            matches.push({
              move_type: MoveType.AIRPLANE,
              main_rank: start,
              length: len,
              cards: playedCounts.slice(),
              total_cards: handSize,
              is_tail: true,
            });
          }
        }
      }
    }
  }

  // Four with three (normal 7 cards, or tail-clear 5/6 cards)
  if ((total === 7 || total === 6 || total === 5) && allowType(MoveType.FOUR_WITH_THREE)) {
    for (let r = mrLast + 1; r < RANK_A; r++) {
      if (hand[r] !== 4 || playedCounts[r] !== 4) continue;
      const otherCount = handSize - 4;
      if (total === 7 && otherCount >= 3) {
        matches.push({
          move_type: MoveType.FOUR_WITH_THREE,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 7,
          is_tail: false,
        });
      } else if (total === handSize && (otherCount === 1 || otherCount === 2)) {
        matches.push({
          move_type: MoveType.FOUR_WITH_THREE,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: handSize,
          is_tail: true,
        });
      }
    }
  }

  // Bomb (4-of-a-kind 3..K, or bare AAA)
  const bombMinRank = mtLast === MoveType.BOMB ? mrLast : -1;
  if (total === 4) {
    for (let r = bombMinRank + 1; r < RANK_A; r++) {
      if (hand[r] === 4 && playedCounts[r] === 4) {
        matches.push({
          move_type: MoveType.BOMB,
          main_rank: r,
          length: 1,
          cards: playedCounts.slice(),
          total_cards: 4,
          is_tail: false,
        });
        break;
      }
    }
  } else if (total === 3 && RANK_A > bombMinRank && hand[RANK_A] === 3 && playedCounts[RANK_A] === 3) {
    matches.push({
      move_type: MoveType.BOMB,
      main_rank: RANK_A,
      length: 1,
      cards: playedCounts.slice(),
      total_cards: 3,
      is_tail: false,
    });
  }

  return matches;
}

export function formatMove(move) {
  if (!move) return "";
  const mt = move.move_type;
  if (mt === MoveType.PASS) return "要不起";
  const rk = RANK_NAMES[move.main_rank] || "";
  const endRk = RANK_NAMES[move.main_rank + move.length - 1] || "";
  const tail = move.is_tail ? " · 甩尾" : "";

  switch (mt) {
    case MoveType.SINGLE:
      return `单张 ${rk}`;
    case MoveType.PAIR:
      return `对子 ${rk}${rk}`;
    case MoveType.STRAIGHT:
      return `顺子 ${rk}-${endRk} (${move.length}张)`;
    case MoveType.CONSECUTIVE_PAIRS:
      return `连对 ${rk}-${endRk} (${move.length}连)`;
    case MoveType.TRIPLE_WITH_TWO:
      return `三带二${tail} ${rk}${rk}${rk}`;
    case MoveType.AIRPLANE:
      return `飞机${tail} ${rk}-${endRk}`;
    case MoveType.FOUR_WITH_THREE:
      return `四带三${tail} ${rk}${rk}${rk}${rk}`;
    case MoveType.BOMB:
      return move.main_rank === RANK_A ? "三A炸" : `${rk}${rk}${rk}${rk}炸`;
    default:
      return "合法牌型";
  }
}

/**
 * Pure local validation with crisp Chinese reason messages (< 0.2ms).
 */
export function validateLocalSelection(selectedCards, humanCards, lastMove, oppHandSize) {
  if (!selectedCards || selectedCards.length === 0) {
    return { valid: false, reason: "点击或按住横划选牌", move: null, label: "" };
  }
  const handCounts = cardsToCounts(humanCards);
  const playedCounts = cardsToCounts(selectedCards);
  const matches = identifyMovesFast(playedCounts, handCounts, lastMove, oppHandSize);

  if (matches.length > 0) {
    // Prefer BOMB if ambiguous (e.g., never collides here, but safe) then higher type
    const pick = matches.find((m) => m.move_type === MoveType.BOMB) || matches[0];
    return {
      valid: true,
      move: pick,
      label: formatMove(pick),
      reason: "",
    };
  }

  // Helpful specific diagnostic message
  const isLeading = !lastMove || lastMove.move_type === MoveType.PASS;
  const total = selectedCards.length;

  // Check if it's a singleton-max violation
  if (oppHandSize === 1 && total === 1 && (isLeading || lastMove.move_type === MoveType.SINGLE)) {
    let maxRank = -1;
    for (let r = NUM_RANKS - 1; r >= 0; r--) {
      if (handCounts[r] > 0) {
        maxRank = r;
        break;
      }
    }
    const selRank = selectedCards[0].rank;
    if (selRank !== maxRank && (isLeading || maxRank > lastMove.main_rank)) {
      return {
        valid: false,
        reason: `对手报单，单张必出最大牌（${RANK_NAMES[maxRank]}）`,
        move: null,
        label: "",
      };
    }
  }

  // Check if valid as a free lead, i.e., simply can't beat lastMove
  if (!isLeading) {
    const freeMatches = identifyMovesFast(playedCounts, handCounts, null, oppHandSize);
    if (freeMatches.length > 0) {
      return {
        valid: false,
        reason: `无法压过上家（${formatMove(lastMove)}）`,
        move: null,
        label: "",
      };
    }
  }

  if (total === 3) {
    return { valid: false, reason: "仅最后一手可甩尾三张", move: null, label: "" };
  }
  if (total === 4) {
    return { valid: false, reason: "四张需为炸弹、两连对或最后一手三带一", move: null, label: "" };
  }

  return { valid: false, reason: "所选牌型不合法", move: null, label: "" };
}

/**
 * Determine whether the human player must pass (pure local check, < 0.5ms).
 */
export function checkMustPass(humanCards, lastMove, oppHandSize) {
  if (!lastMove || lastMove.move_type === MoveType.PASS) return false;
  const hand = cardsToCounts(humanCards);
  const handSize = sumCounts(hand);
  if (handSize === 0) return false;

  const mt = lastMove.move_type;
  const mr = lastMove.main_rank;
  const ml = lastMove.length;

  // Check beating bombs first (fast O(13))
  const bombMin = mt === MoveType.BOMB ? mr : -1;
  for (let r = bombMin + 1; r < RANK_A; r++) {
    if (hand[r] === 4) return false;
  }
  if (RANK_A > bombMin && hand[RANK_A] === 3) return false;

  if (mt === MoveType.BOMB) return true;

  if (mt === MoveType.SINGLE) {
    if (oppHandSize === 1) {
      for (let r = NUM_RANKS - 1; r > mr; r--) {
        if (hand[r] > 0) return false;
      }
      return true;
    }
    for (let r = mr + 1; r < NUM_RANKS; r++) {
      if (hand[r] >= 1) return false;
    }
    return true;
  }

  if (mt === MoveType.PAIR) {
    for (let r = mr + 1; r <= MAX_SEQ_RANK; r++) {
      if (hand[r] >= 2) return false;
    }
    return true;
  }

  if (mt === MoveType.STRAIGHT) {
    if (ml < 5 || ml > 12) return true;
    for (let start = mr + 1; start <= 12 - ml; start++) {
      let ok = true;
      for (let r = start; r < start + ml; r++) {
        if (hand[r] < 1) {
          ok = false;
          break;
        }
      }
      if (ok) return false;
    }
    return true;
  }

  if (mt === MoveType.CONSECUTIVE_PAIRS) {
    if (ml < 2 || ml > 12) return true;
    for (let start = mr + 1; start <= 12 - ml; start++) {
      let ok = true;
      for (let r = start; r < start + ml; r++) {
        if (hand[r] < 2) {
          ok = false;
          break;
        }
      }
      if (ok) return false;
    }
    return true;
  }

  if (mt === MoveType.TRIPLE_WITH_TWO) {
    for (let r = mr + 1; r <= MAX_SEQ_RANK; r++) {
      if (hand[r] < 3) continue;
      if (handSize - hand[r] >= 2) return false;
      if (hand[r] === 3 && (handSize === 4 || (handSize === 3 && r !== RANK_A))) return false;
    }
    return true;
  }

  if (mt === MoveType.AIRPLANE) {
    if (ml < 2 || ml > 12) return true;
    for (let start = mr + 1; start <= 12 - ml; start++) {
      let ok = true;
      let mainSum = 0;
      for (let r = start; r < start + ml; r++) {
        if (hand[r] < 3) {
          ok = false;
          break;
        }
        mainSum += hand[r];
      }
      if (!ok) continue;
      const needed = 2 * ml;
      const others = handSize - mainSum;
      if (others >= needed || (mainSum === 3 * ml && others >= 0 && others < needed)) return false;
    }
    return true;
  }

  if (mt === MoveType.FOUR_WITH_THREE) {
    for (let r = mr + 1; r < RANK_A; r++) {
      if (hand[r] === 4 && handSize - 4 >= 1) return false;
    }
    return true;
  }

  return true;
}

/**
 * Pick concrete card IDs matching a count vector (preferring lower-order suits stably).
 */
function pickConcreteIds(humanCards, counts) {
  const byRank = new Array(NUM_RANKS).fill(null).map(() => []);
  for (const c of sortCardsDesc(humanCards)) {
    byRank[c.rank].push(c.id);
  }
  const ids = [];
  for (let r = NUM_RANKS - 1; r >= 0; r--) {
    const need = counts[r];
    if (need > 0) {
      const pool = byRank[r];
      for (let i = 0; i < need && i < pool.length; i++) {
        ids.push(pool[i]);
      }
    }
  }
  return ids;
}

/**
 * Fast, human-friendly pure-rule legal move suggestions for Hint (H) — 0 ms local!
 * Avoids combinatorial explosion on wing-heavy hands by capping suggestions neatly.
 */
export function generateSuggestions(humanCards, lastMove, oppHandSize, limit = 24) {
  const hand = cardsToCounts(humanCards);
  const handSize = sumCounts(hand);
  if (handSize === 0) return [];

  const isLeading = !lastMove || lastMove.move_type === MoveType.PASS;
  const raw = [];

  if (isLeading) {
    // Prefer sensible non-bomb plays first, keeping one clean wing option per triple/airplane
    const singles = [];
    const pairs = [];
    const straights = [];
    const consec = [];
    const bombs = [];
    genSingles(hand, -1, oppHandSize, singles);
    genPairs(hand, -1, pairs);
    genStraights(hand, null, -1, straights);
    genConsecutivePairs(hand, null, -1, consec);
    genBombs(hand, -1, bombs);

    // One clean triple suggestion per rank (pick smallest non-bomb wing cards)
    const triples = [];
    for (let r = 0; r <= MAX_SEQ_RANK; r++) {
      if (hand[r] < 3) continue;
      const otherCount = handSize - hand[r];
      if (otherCount >= 2) {
        const wing = new Array(NUM_RANKS).fill(0);
        let picked = 0;
        for (let wr = 0; wr < NUM_RANKS && picked < 2; wr++) {
          if (wr === r || hand[wr] === 0) continue;
          if (hand[wr] === 4) continue;
          const take = Math.min(hand[wr], 2 - picked);
          wing[wr] = take;
          picked += take;
        }
        if (picked < 2) {
          for (let wr = 0; wr < NUM_RANKS && picked < 2; wr++) {
            if (wr === r || hand[wr] === 0) continue;
            const take = Math.min(hand[wr] - wing[wr], 2 - picked);
            wing[wr] += take;
            picked += take;
          }
        }
        if (picked === 2) {
          const cards = singleRankCards(r, 3);
          triples.push({
            move_type: MoveType.TRIPLE_WITH_TWO,
            main_rank: r,
            length: 1,
            cards: addWingToBase(cards, wing),
            total_cards: 5,
            is_tail: false,
          });
        }
      } else if (hand[r] === 3 && (handSize === 3 || handSize === 4) && !(handSize === 3 && r === RANK_A)) {
        const cards = hand.slice();
        triples.push({
          move_type: MoveType.TRIPLE_WITH_TWO,
          main_rank: r,
          length: 1,
          cards,
          total_cards: handSize,
          is_tail: true,
        });
      }
    }

    // Prioritize natural freeing leads: long straights/consec pairs, triples, pairs, singles, bombs
    straights.sort((a, b) => b.length - a.length || a.main_rank - b.main_rank);
    consec.sort((a, b) => b.length - a.length || a.main_rank - b.main_rank);
    raw.push(...triples, ...consec.slice(0, 3), ...straights.slice(0, 4), ...pairs, ...singles, ...bombs);
  } else {
    const mt = lastMove.move_type;
    const mr = lastMove.main_rank;
    const ml = lastMove.length;
    const bombs = [];
    if (mt === MoveType.BOMB) {
      genBombs(hand, mr, bombs);
      raw.push(...bombs);
    } else {
      const beating = [];
      if (mt === MoveType.SINGLE) genSingles(hand, mr, oppHandSize, beating);
      else if (mt === MoveType.PAIR) genPairs(hand, mr, beating);
      else if (mt === MoveType.STRAIGHT) genStraights(hand, ml, mr, beating);
      else if (mt === MoveType.CONSECUTIVE_PAIRS) genConsecutivePairs(hand, ml, mr, beating);
      else if (mt === MoveType.TRIPLE_WITH_TWO) {
        // Pick minimal natural wings per rank
        for (let r = mr + 1; r <= MAX_SEQ_RANK; r++) {
          if (hand[r] < 3) continue;
          const otherCount = handSize - hand[r];
          if (otherCount >= 2) {
            const wing = new Array(NUM_RANKS).fill(0);
            let picked = 0;
            for (let wr = 0; wr < NUM_RANKS && picked < 2; wr++) {
              if (wr === r || hand[wr] === 0) continue;
              const take = Math.min(hand[wr], 2 - picked);
              wing[wr] = take;
              picked += take;
            }
            beating.push({
              move_type: MoveType.TRIPLE_WITH_TWO,
              main_rank: r,
              length: 1,
              cards: addWingToBase(singleRankCards(r, 3), wing),
              total_cards: 5,
              is_tail: false,
            });
          } else if (hand[r] === 3 && (handSize === 4 || (handSize === 3 && r !== RANK_A))) {
            beating.push({
              move_type: MoveType.TRIPLE_WITH_TWO,
              main_rank: r,
              length: 1,
              cards: hand.slice(),
              total_cards: handSize,
              is_tail: true,
            });
          }
        }
      } else if (mt === MoveType.AIRPLANE) {
        for (let start = mr + 1; start <= 12 - ml; start++) {
          let ok = true;
          let mainSum = 0;
          const base = new Array(NUM_RANKS).fill(0);
          for (let r = start; r < start + ml; r++) {
            if (hand[r] < 3) {
              ok = false;
              break;
            }
            base[r] = 3;
            mainSum += hand[r];
          }
          if (!ok) continue;
          const need = 2 * ml;
          const other = handSize - mainSum;
          if (other >= need) {
            const wing = new Array(NUM_RANKS).fill(0);
            let picked = 0;
            for (let wr = 0; wr < NUM_RANKS && picked < need; wr++) {
              if (wr >= start && wr < start + ml) continue;
              const take = Math.min(hand[wr], need - picked);
              wing[wr] = take;
              picked += take;
            }
            beating.push({
              move_type: MoveType.AIRPLANE,
              main_rank: start,
              length: ml,
              cards: addWingToBase(base, wing),
              total_cards: 3 * ml + need,
              is_tail: false,
            });
          } else if (mainSum === 3 * ml && other >= 0 && other < need) {
            beating.push({
              move_type: MoveType.AIRPLANE,
              main_rank: start,
              length: ml,
              cards: hand.slice(),
              total_cards: handSize,
              is_tail: true,
            });
          }
        }
      } else if (mt === MoveType.FOUR_WITH_THREE) {
        for (let r = mr + 1; r < RANK_A; r++) {
          if (hand[r] !== 4) continue;
          const other = handSize - 4;
          if (other >= 3) {
            const wing = new Array(NUM_RANKS).fill(0);
            let picked = 0;
            for (let wr = 0; wr < NUM_RANKS && picked < 3; wr++) {
              if (wr === r || hand[wr] === 0) continue;
              const take = Math.min(hand[wr], 3 - picked);
              wing[wr] = take;
              picked += take;
            }
            beating.push({
              move_type: MoveType.FOUR_WITH_THREE,
              main_rank: r,
              length: 1,
              cards: addWingToBase(singleRankCards(r, 4), wing),
              total_cards: 7,
              is_tail: false,
            });
          } else if (other === 1 || other === 2) {
            beating.push({
              move_type: MoveType.FOUR_WITH_THREE,
              main_rank: r,
              length: 1,
              cards: hand.slice(),
              total_cards: handSize,
              is_tail: true,
            });
          }
        }
      }
      genBombs(hand, -1, bombs);
      raw.push(...beating, ...bombs);
    }
  }

  // Deduplicate by card vector signature & cap neatly
  const seen = new Set();
  const out = [];
  for (const m of raw) {
    if (m.move_type === MoveType.PASS) continue;
    const key = `${m.move_type}:${m.cards.join(",")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      move: m,
      label: formatMove(m),
      card_ids: pickConcreteIds(humanCards, m.cards),
    });
    if (out.length >= limit) break;
  }
  return out;
}

export { countsEqual, sumCounts };
