/** Tiny hand-made 8 × 8 pictures. 0 is black, 9 is white. */

function picture(rows: string[]) {
  return rows.map((row) => [...row].map((char) => (char === '#' ? 9 : 0)))
}

export const PICTURES = {
  seven: {
    label: 'a “7”',
    pixels: picture([
      '........',
      '.######.',
      '.....##.',
      '.....#..',
      '....##..',
      '....#...',
      '....#...',
      '........',
    ]),
  },
  square: {
    label: 'a square',
    pixels: picture([
      '........',
      '........',
      '..####..',
      '..####..',
      '..####..',
      '..####..',
      '........',
      '........',
    ]),
  },
  bar: {
    label: 'a standing bar',
    pixels: picture([
      '........',
      '...##...',
      '...##...',
      '...##...',
      '...##...',
      '...##...',
      '...##...',
      '........',
    ]),
  },
} as const

export type PictureId = keyof typeof PICTURES
