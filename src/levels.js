// Sokoban-style level definitions.
// Legend:
//   '#' = wall
//   ' ' = floor
//   '.' = target pad
//   '$' = box
//   '@' = player start
//
// All levels are hand-designed to be solvable with push logic only.

export const levels = [
  // Level 1 — intro: two straight pushes up.
  [
    '########',
    '#      #',
    '# ..   #',
    '# $$   #',
    '#  @   #',
    '#      #',
    '########',
  ],
  // Level 2 — two boxes, two targets, still straight pushes.
  [
    '########',
    '#      #',
    '# .  . #',
    '#      #',
    '# $  $ #',
    '#  @   #',
    '#      #',
    '########',
  ],
  // Level 3 — teaches side-pushing (push up, then right, then up).
  [
    '########',
    '#      #',
    '#   .  #',
    '#      #',
    '#  $   #',
    '#  @   #',
    '#      #',
    '########',
  ],
  // Level 4 — two boxes, one needs a detour around the other.
  [
    '########',
    '#      #',
    '# .  . #',
    '#      #',
    '#  $   #',
    '# $    #',
    '#  @   #',
    '#      #',
    '########',
  ],
];
