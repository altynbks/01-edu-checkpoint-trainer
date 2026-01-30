export interface Level {
  id: number;
  title: string;
  problemIds: number[];
}

export const levels: Level[] = [
  {
    id: 1,
    title: "Group 1",
    // only1, onlya, onlyb, onlyf, onlyz
    problemIds: [1, 2, 3, 4, 5],
  },
  {
    id: 2,
    title: "Group 2",
    // checknumber, countalpha, countcharacter, printif, printifnot, rectperimeter, retainfirsthalf
    problemIds: [6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: 3,
    title: "Group 3",
    // cameltosnakecase, digitlen, firstword, fishandchips, gcd, hashcode, lastword, repeatalpha, searchreplace
    problemIds: [13, 14, 15, 16, 17, 18, 19, 20, 21],
  },
  {
    id: 4,
    title: "Group 4",
    // cleanstr, expandstr, findprevprime, fromto, iscapitalized, itoa, printmemory, printrevcomb, thirdtimeisacharm, weareunique, zipstring
    problemIds: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32],
  },
  {
    id: 5,
    title: "Group 5",
    // addprimesum, canjump, chunk, concatalternate, concatslice, fprime, hiddenp, inter, reversestrcap, saveandmiss, union, wdmatch
    problemIds: [33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44],
  },
  {
    id: 6,
    title: "Group 6",
    // fifthandskip, notdecimal, revconcatalternate, slice
    problemIds: [45, 46, 47, 48],
  },
  {
    id: 7,
    title: "Group 7",
    // findpairs, revwstr, rostring, wordflip
    problemIds: [49, 50, 51, 52],
  },
  {
    id: 8,
    title: "Group 8",
    // itoabase, options, piglatin, romannumbers
    problemIds: [53, 54, 55, 56],
  },
  {
    id: 9,
    title: "Group 9",
    // brackets, rpncalc
    problemIds: [57, 58],
  },
  {
    id: 10,
    title: "Group 10",
    // brainfuck, grouping
    problemIds: [59, 60],
  },
];