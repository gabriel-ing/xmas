export const ROUND_TIME_LIMIT_MS = 5 * 60 * 1000; // 5 minutes per quiz round
export const ORIGAMI_TIME_LIMIT_MS = 3 * 60 * 1000; // 3 minutes

export const ROUNDS = [
  {
    id: 'riddles',
    shortLabel: 'Round 1',
    title: 'Winter Riddles',
    icon: '❄️',
    intro:
      'Four crisp Christmas riddles. You have 5 minutes for the whole round and can jump back and forth — one locked guess each!',
    questions: [
      {
        id: 'r1',
        type: 'text',
        prompt:
          'I’m dressed in white from head to toe, yet never feel the biting snow. I shrink each time I share my light, and weep clear tears throughout the night. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['candle', 'candles', 'christmas candle', 'taper'],
        displayAnswer: 'A candle',
        points: 10,
        explanation: 'Warm wax melts down like clear tears as the wick burns.'
      },
      {
        id: 'r2',
        type: 'text',
        prompt:
          'I have a thousand needles, yet I never sew a seam. I hold up stars and glowing lights inside your winter dream. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: [
          'christmas tree',
          'pine tree',
          'fir tree',
          'evergreen',
          'evergreen tree',
          'spruce',
          'spruce tree',
          'tree'
        ],
        displayAnswer: 'A Christmas tree',
        points: 10,
        explanation: 'Evergreen needles stay sharp and green all winter long.'
      },
      {
        id: 'r3',
        type: 'text',
        prompt:
          'I paint your window overnight without a single brush in sight. I vanish in the morning glow, though I am neither rain nor snow. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: [
          'frost',
          'jack frost',
          'window frost',
          'hoarfrost',
          'ice crystal',
          'ice crystals'
        ],
        displayAnswer: 'Frost',
        points: 10,
        explanation: 'Crystalline frost patterns disappear as soon as the sun warms the glass.'
      },
      {
        id: 'r4',
        type: 'text',
        prompt:
          'You can catch me by the dozens on a chilly winter night, but try to hold me in your palm and I vanish out of sight. What am I?',
        placeholder: 'Type your answer…',
        acceptedAnswers: ['snowflake', 'snowflakes', 'snow flake', 'snow'],
        displayAnswer: 'A snowflake',
        points: 10,
        explanation: 'Body heat melts a snowflake almost the instant it lands in your hand.'
      }
    ]
  },
  {
    id: 'puzzles',
    shortLabel: 'Round 2',
    title: 'North Pole Puzzles',
    icon: '🧩',
    intro:
      'Four quick logic and word puzzles to warm up your hands. 5 minutes for the round — flip back and forth freely, single try each!',
    questions: [
      {
        id: 'p1',
        type: 'choice',
        prompt: 'Which classic Christmas carol do these emojis describe?',
        visualText: '🕯️ + 🤫 + 🌙',
        options: ['O Holy Night', 'Silent Night', 'Silver Bells', 'Star of Wonder'],
        correctIndex: 1,
        points: 10,
        explanation: 'Candlelight, hush, and moon = Silent Night.'
      },
      {
        id: 'p2',
        type: 'choice',
        prompt:
          'An elf wraps 2 gifts on Day 1, then follows a secret rule each day. What number comes next?',
        visualText: '2 → 5 → 11 → 23 → ?',
        options: ['35', '44', '47', '49'],
        correctIndex: 2,
        points: 10,
        explanation: 'Each day is double the previous plus 1: (23 × 2) + 1 = 47.'
      },
      {
        id: 'p3',
        type: 'choice',
        prompt: 'If both clues below are true, what is the value of one Gold Star?',
        visualSvg: `
          <svg viewBox="0 0 320 112" width="320" height="112" role="img" aria-label="Two blue baubles equal one gold star. One gold star plus one blue bauble equals 15.">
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
              <text x="174" y="24" font-size="24" font-weight="900" fill="#007ec4" text-anchor="middle">15</text>
            </g>
          </svg>
        `,
        options: ['5', '8', '10', '12'],
        correctIndex: 2,
        points: 10,
        explanation: 'Three baubles equal 15, so each bauble is 5 and the star is 10.'
      },
      {
        id: 'p4',
        type: 'text',
        prompt: 'Unscramble these 8 letters to find something hung by the fire:',
        visualText: 'N  G  I  K  C  O  S  T',
        placeholder: 'Type the unscrambled word…',
        acceptedAnswers: ['stocking', 'stockings'],
        displayAnswer: 'Stocking',
        points: 10,
        explanation: 'N-G-I-K-C-O-S-T rearranges cleanly to STOCKING.'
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
