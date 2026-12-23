export const ROUND_TIME_LIMIT_MS = 5 * 60 * 1000; // 5 minutes per quiz round
export const ORIGAMI_TIME_LIMIT_MS = 3 * 60 * 1000; // 3 minutes

export const ROUNDS = [
  {
    id: 'riddles',
    shortLabel: 'Round 1',
    title: 'Winter Riddles',
    icon: '❄️',
    timeLimitMs: 2 * 60 * 1000,
    intro:
      'Four trickier winter riddles. You have 2 minutes for the whole round and can jump back and forth — typos are forgiven, one locked guess each!',
    questions: [
      {
        id: 'r1',
        type: 'text',
        prompt:
          'I hang from the eaves like a silver spear, born of a thaw yet frozen in place. I grow in the cold without soil or seed, and vanish the moment I start to weep. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['icicle', 'icicles', 'ice cycle'],
        displayAnswer: 'An icicle',
        points: 10,
        explanation: 'Icicles form from dripping meltwater that refreezes into a sharp hanging spike.'
      },
      {
        id: 'r2',
        type: 'text',
        prompt:
          'On December 24th I cross oceans, deserts, and snow-capped peaks to reach millions of homes — yet I never once leave my corner. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['stamp', 'postage stamp', 'stamps'],
        displayAnswer: 'A stamp',
        points: 10,
        explanation: 'A postage stamp travels the world on a letter while staying in the top-right corner.'
      },
      {
        id: 'r3',
        type: 'text',
        prompt:
          'You hear me before you see me, and see me only when the air turns sharp and cold. I’m born from your own warmth, fade in a heartbeat, and leave no mark behind. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['breath', 'your breath', 'warm breath', 'my breath'],
        displayAnswer: 'Your breath',
        points: 10,
        explanation: 'Warm moisture in your breath condenses into a brief cloud in freezing air.'
      },
      {
        id: 'r4',
        type: 'text',
        prompt:
          'I’m opened with delight on Christmas Day, yet have no ribbon, box, or bow. Turn my face and I mark the year ahead; ignore me and the months still go. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['calendar', 'wall calendar', 'advent calendar'],
        displayAnswer: 'A calendar',
        points: 10,
        explanation: 'A new calendar marks out the coming year page by page.'
      }
    ]
  },
  {
    id: 'puzzles',
    shortLabel: 'Round 2',
    title: 'North Pole Puzzles',
    icon: '🧩',
    timeLimitMs: 5 * 60 * 1000,
    intro:
      'Four tougher logic, emoji, and word puzzles. 5 minutes for the round — flip back and forth freely, typos forgiven!',
    questions: [
      {
        id: 'p1',
        type: 'text',
        prompt: 'Which classic Christmas song do these emojis describe?',
        visualText: '👀 + 👩‍🦱 + 💋 + 🎅',
        placeholder: 'Type the song title…',
        acceptedAnswers: [
          'i saw mommy kissing santa claus',
          'i saw mummy kissing santa claus',
          'mommy kissing santa claus',
          'mummy kissing santa claus',
          'i saw mommy kissing santa',
          'i saw mummy kissing santa'
        ],
        displayAnswer: 'I Saw Mommy Kissing Santa Claus',
        points: 10,
        explanation: 'Eyes + mum + kiss + Santa = I Saw Mommy (or Mummy!) Kissing Santa Claus.'
      },
      {
        id: 'p2',
        type: 'choice',
        prompt:
          'An elf stacks presents following a hidden pattern each hour. What number comes next?',
        visualText: '2 → 6 → 12 → 20 → 30 → ?',
        options: ['38', '40', '42', '44'],
        correctIndex: 2,
        points: 10,
        explanation: 'The gaps grow by 2 each time (+4, +6, +8, +10, +12): 30 + 12 = 42.'
      },
      {
        id: 'p3',
        type: 'choice',
        prompt: 'If both clues below are true, what is the value of one Gold Star?',
        visualSvg: `
          <svg viewBox="0 0 320 112" width="320" height="112" role="img" aria-label="Two blue baubles equal one gold star. One gold star plus one blue bauble equals 27.">
            <g transform="translate(74,18)">
              <circle cx="20" cy="18" r="14" fill="#23aaf0" stroke="#ffffff" stroke-width="2.5"/>
              <circle cx="15" cy="13" r="4" fill="#9de5ff" opacity="0.9"/>
              <rect x="16" y="1" width="8" height="5" rx="1.5" fill="#f5b400"/>
              <circle cx="58" cy="18" r="14" fill="#23aaf0" stroke="#ffffff" stroke-width="2.5"/>
              <circle cx="53" cy="13" r="4" fill="#9de5ff" opacity="0.9"/>
              <rect x="54" y="1" width="8" height="5" rx="1.5" fill="#f5b400"/>
              <text x="106" y="25" font-size="22" font-weight="900" fill="#163357" text-anchor="middle">=</text>
              <polygon points="154,2 159,13 171,14 162,22 164,34 154,28 144,34 146,22 137,14 149,13" fill="#f5b400" stroke="#ffffff" stroke-width="2"/>
            </g>
            <line x1="20" y1="62" x2="300" y2="62" stroke="#bfdcf2" stroke-width="2" stroke-dasharray="5 5"/>
            <g transform="translate(66,70)">
              <polygon points="22,0 27,11 39,12 30,20 32,32 22,26 12,32 14,20 5,12 17,11" fill="#f5b400" stroke="#ffffff" stroke-width="2"/>
              <text x="62" y="23" font-size="22" font-weight="900" fill="#163357" text-anchor="middle">+</text>
              <circle cx="96" cy="17" r="14" fill="#23aaf0" stroke="#ffffff" stroke-width="2.5"/>
              <circle cx="91" cy="12" r="4" fill="#9de5ff" opacity="0.9"/>
              <rect x="92" y="0" width="8" height="5" rx="1.5" fill="#f5b400"/>
              <text x="136" y="23" font-size="22" font-weight="900" fill="#163357" text-anchor="middle">=</text>
              <text x="174" y="24" font-size="24" font-weight="900" fill="#007ec4" text-anchor="middle">27</text>
            </g>
          </svg>
        `,
        options: ['9', '12', '15', '18'],
        correctIndex: 3,
        points: 10,
        explanation: 'Three baubles equal 27, so each bauble is 9 and the Gold Star is 18.'
      },
      {
        id: 'p4',
        type: 'text',
        prompt: 'Unscramble these 9 letters to find a festive doorway tradition:',
        visualText: 'T  E  L  I  M  E  T  O  S',
        placeholder: 'Type the unscrambled word…',
        acceptedAnswers: ['mistletoe'],
        displayAnswer: 'Mistletoe',
        points: 10,
        explanation: 'T-E-L-I-M-E-T-O-S rearranges cleanly to MISTLETOE.'
      }
    ]
  }
];

export const ORIGAMI_MODELS = [
  {
    id: 'easy',
    modelKey: 'hat',
    name: 'Santa Hat',
    difficulty: 'Easy',
    icon: '🎅',
    steps: 4,
    points: 10,
    blurb: 'Turn up a contrasting brim and bend the tip.'
  },
  {
    id: 'medium',
    modelKey: 'bauble',
    name: 'Winter Bauble',
    difficulty: 'Medium',
    icon: '🔮',
    steps: 8,
    points: 20,
    blurb: 'Shape four corners around a centered gold cap.'
  },
  {
    id: 'hard',
    modelKey: 'tree',
    name: 'Christmas Tree',
    difficulty: 'Hard',
    icon: '🎄',
    steps: 11,
    points: 30,
    blurb: 'Lift individual flaps for the trunk and branches.'
  }
];

export function getRank(totalScore, maxScore) {
  const ratio = maxScore > 0 ? totalScore / maxScore : 0;
  if (ratio >= 0.9) return { icon: '👑', title: 'North Pole Legend' };
  if (ratio >= 0.7) return { icon: '⭐', title: 'Chief Toymaker' };
  if (ratio >= 0.5) return { icon: '🦌', title: 'Sleigh Navigator' };
  if (ratio >= 0.3) return { icon: '🧤', title: 'Elf Apprentice' };
  return { icon: '☃️', title: 'Cozy Snow Explorer' };
}
