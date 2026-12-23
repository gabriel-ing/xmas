import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ROUNDS,
  ORIGAMI_MODELS,
  ROUND_TIME_LIMIT_MS,
  ORIGAMI_TIME_LIMIT_MS,
  getRank
} from '../js/data.js';
import {
  normalizeAnswer,
  levenshtein,
  isTextAnswerCorrect
} from '../js/matcher.js';
import { formatTime } from '../js/timer.js';

describe('matcher', () => {
  it('normalizes casing, whitespace, leading articles, and punctuation', () => {
    assert.equal(normalizeAnswer('  A Candle!  '), 'candle');
    assert.equal(normalizeAnswer('The   Christmas-Tree?'), 'christmas tree');
    assert.equal(normalizeAnswer('an evergreen.'), 'evergreen');
    assert.equal(normalizeAnswer('  '), '');
    assert.equal(normalizeAnswer(null), '');
    assert.equal(normalizeAnswer(undefined), '');
  });

  it('computes edit distance accurately', () => {
    assert.equal(levenshtein('calendar', 'calendar'), 0);
    assert.equal(levenshtein('calendar', 'calender'), 1);
    assert.equal(levenshtein('mistletoe', 'misletoe'), 1);
    assert.equal(levenshtein('', 'abc'), 3);
  });

  it('matches exact and forgivingly misspelled answers', () => {
    assert.equal(isTextAnswerCorrect('a stamp!', ['stamp']), true);
    assert.equal(isTextAnswerCorrect('calender', ['calendar']), true);
    assert.equal(isTextAnswerCorrect('misletoe', ['mistletoe']), true);
    assert.equal(isTextAnswerCorrect('icicl', ['icicle']), true);
    assert.equal(isTextAnswerCorrect('i think its a stamp', ['stamp']), true);
    assert.equal(
      isTextAnswerCorrect('i saw mummy kising santa clause', [
        'i saw mommy kissing santa claus',
        'i saw mummy kissing santa claus'
      ]),
      true
    );
  });

  it('rejects empty, numeric-close, or genuinely wrong guesses', () => {
    assert.equal(isTextAnswerCorrect('', ['icicle']), false);
    assert.equal(isTextAnswerCorrect('   ', ['icicle']), false);
    assert.equal(isTextAnswerCorrect('snowman', ['icicle']), false);
    assert.equal(isTextAnswerCorrect('cat', ['hat']), false);
    assert.equal(isTextAnswerCorrect('12', ['15']), false);
    assert.equal(isTextAnswerCorrect('icicle', []), false);
  });
});

describe('timer', () => {
  it('formats milliseconds as m:ss using ceiling semantics', () => {
    assert.equal(formatTime(180000), '3:00');
    assert.equal(formatTime(179001), '3:00');
    assert.equal(formatTime(179000), '2:59');
    assert.equal(formatTime(9500), '0:10');
    assert.equal(formatTime(1000), '0:01');
    assert.equal(formatTime(1), '0:01');
    assert.equal(formatTime(0), '0:00');
    assert.equal(formatTime(-5000), '0:00');
  });

  it('sets Round 1 to 2 minutes, Round 2 to 2 minutes, and origami limit to 3 minutes', () => {
    assert.equal(ROUNDS[0].timeLimitMs, 120000);
    assert.equal(ROUNDS[1].timeLimitMs, 120000);
    assert.equal(ROUND_TIME_LIMIT_MS, 300000);
    assert.equal(ORIGAMI_TIME_LIMIT_MS, 180000);
  });
});

describe('quiz data integrity', () => {
  it('defines 2 quiz rounds with 3-5 unique questions each', () => {
    assert.equal(ROUNDS.length, 2);
    const seenIds = new Set();

    for (const round of ROUNDS) {
      assert.ok(round.id && round.title && round.shortLabel);
      assert.ok(round.questions.length >= 3 && round.questions.length <= 5);

      for (const q of round.questions) {
        assert.ok(q.id, 'question must have id');
        assert.equal(seenIds.has(q.id), false, `duplicate id: ${q.id}`);
        seenIds.add(q.id);
        assert.ok(q.prompt && q.points > 0);

        if (q.type === 'choice') {
          assert.ok(Array.isArray(q.options) && q.options.length >= 2);
          assert.ok(
            Number.isInteger(q.correctIndex) &&
              q.correctIndex >= 0 &&
              q.correctIndex < q.options.length,
            `invalid correctIndex on ${q.id}`
          );
        } else if (q.type === 'text') {
          assert.ok(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0);
          assert.equal(
            isTextAnswerCorrect(q.displayAnswer || q.acceptedAnswers[0], q.acceptedAnswers),
            true,
            `displayAnswer must match acceptedAnswers on ${q.id}`
          );
        } else {
          assert.fail(`unexpected question type: ${q.type}`);
        }
      }
    }
  });

  it('uses free-text input for the emoji song puzzle and keeps anagram letters exact', () => {
    const p1 = ROUNDS[1].questions.find((q) => q.id === 'p1');
    const p4 = ROUNDS[1].questions.find((q) => q.id === 'p4');
    assert.equal(p1.type, 'text');
    assert.equal(p4.type, 'text');
    const scrambled = p4.visualText.replace(/\s+/g, '').toLowerCase().split('').sort().join('');
    const target = p4.acceptedAnswers[0].toLowerCase().split('').sort().join('');
    assert.equal(scrambled, target);
  });

  it('defines easy, medium, and hard origami models mapped to bauble, tree, dragon', () => {
    assert.equal(ORIGAMI_MODELS.length, 3);
    assert.deepEqual(
      ORIGAMI_MODELS.map((m) => ({ id: m.id, modelKey: m.modelKey })),
      [
        { id: 'easy', modelKey: 'bauble' },
        { id: 'medium', modelKey: 'tree' },
        { id: 'hard', modelKey: 'dragon' }
      ]
    );
    assert.ok(ORIGAMI_MODELS[0].points < ORIGAMI_MODELS[1].points);
    assert.ok(ORIGAMI_MODELS[1].points < ORIGAMI_MODELS[2].points);
  });

  it('returns the right rank bracket across score boundaries', () => {
    assert.equal(getRank(110, 110).title, 'North Pole Legend');
    assert.equal(getRank(99, 110).title, 'North Pole Legend');
    assert.equal(getRank(98, 110).title, 'Chief Toymaker');
    assert.equal(getRank(77, 110).title, 'Chief Toymaker');
    assert.equal(getRank(55, 110).title, 'Sleigh Navigator');
    assert.equal(getRank(33, 110).title, 'Elf Apprentice');
    assert.equal(getRank(0, 110).title, 'Cozy Snow Explorer');
    assert.equal(getRank(0, 0).title, 'Cozy Snow Explorer');
  });
});
