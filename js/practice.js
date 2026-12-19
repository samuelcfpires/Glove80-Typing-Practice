export function createTest(text) {
  return {
    text,
    index: 0,
    misses: new Set(),
    correct: 0,
    incorrect: 0,
    startedAt: null,
    finishedAt: null,
  };
}

export function inputChar(test, ch, now) {
  if (test.finishedAt) return "done";
  if (!test.startedAt) test.startedAt = now;
  const at = test.index;
  const expected = test.text[at];
  test.index += 1;
  if (ch === expected) {
    test.correct += 1;
  } else {
    test.incorrect += 1;
    test.misses.add(at);
  }
  if (test.index >= test.text.length) test.finishedAt = now;
  return ch === expected ? "ok" : "miss";
}

export function backspace(test) {
  if (test.finishedAt || test.index === 0) return;
  test.index -= 1;
  if (test.misses.delete(test.index)) {
    test.incorrect = Math.max(0, test.incorrect - 1);
    return;
  }
  test.correct = Math.max(0, test.correct - 1);
}

export function statsFor(test, now) {
  const end = test.finishedAt ?? now;
  const elapsed = test.startedAt ? Math.max(0, end - test.startedAt) : 0;
  const minutes = elapsed / 60000;
  const wpm = minutes > 0 ? (test.index / 5) / minutes : 0;
  const typed = test.correct + test.incorrect;
  const accuracy = typed > 0 ? test.correct / typed : 1;
  return {
    wpm,
    accuracy,
    elapsed,
    done: Boolean(test.finishedAt),
    started: Boolean(test.startedAt),
  };
}
