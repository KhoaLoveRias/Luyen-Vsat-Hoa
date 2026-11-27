export function gradePart1(item, answers = {}) {
  const results = item.statements.map((st) => {
    const userAnswer = answers[st.id] ?? null;
    const isCorrect = userAnswer === st.answer;
    return {
      id: st.id,
      userAnswer,
      correctAnswer: st.answer,
      isCorrect,
    };
  });
  const correct = results.filter((r) => r.isCorrect).length;
  return { correct, total: item.statements.length, results };
}

export function gradePart2(item, answers = {}) {
  const results = item.questions.map((q) => {
    const userAnswer = answers[q.id] ?? null;
    const isCorrect = userAnswer === q.answer;
    return {
      id: q.id,
      userAnswer,
      correctAnswer: q.answer,
      isCorrect,
    };
  });
  const correct = results.filter((r) => r.isCorrect).length;
  return { correct, total: item.questions.length, results };
}

export function gradePart3(item, answers = {}) {
  const results = item.prompts.map((p) => {
    const userAnswer = answers[p.id] ?? '';
    const isCorrect = userAnswer === p.answer;
    return {
      id: p.id,
      userAnswer,
      correctAnswer: p.answer,
      isCorrect,
    };
  });
  const correct = results.filter((r) => r.isCorrect).length;
  return { correct, total: item.prompts.length, results };
}

export function normalizeShortAnswer(raw, unit = '') {
  if (typeof raw !== 'string') return '';
  let s = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/[−–]/g, '-')
    .replace(/^\+/, '')
    .replace(/,/g, '.')
    .toLowerCase();

  const cleanUnit = typeof unit === 'string' ? unit.trim().replace(/\s+/g, '').toLowerCase() : '';
  if (cleanUnit && s.endsWith(cleanUnit)) {
    s = s.slice(0, -cleanUnit.length);
  } else if (s.endsWith('%')) {
    s = s.slice(0, -1);
  }

  return s;
}

export function gradePart4(item, answers = {}) {
  const raw =
    typeof answers === 'string'
      ? answers
      : typeof answers?.answer === 'string'
        ? answers.answer
        : '';

  const trimmed = raw.trim();
  const normalizedUser = normalizeShortAnswer(raw, item.unit);
  const acceptList = (item.accept || [item.answer]).map((a) =>
    normalizeShortAnswer(String(a), item.unit)
  );

  let isCorrect = normalizedUser.length > 0 && acceptList.includes(normalizedUser);

  if (!isCorrect && normalizedUser.length > 0) {
    const numericRe = /^[+-]?\d+(\.\d+)?$/;
    const normalizedTarget = normalizeShortAnswer(String(item.answer), item.unit);
    if (numericRe.test(normalizedUser) && numericRe.test(normalizedTarget)) {
      const userNum = Number(normalizedUser);
      const targetNum = Number(normalizedTarget);
      const tol = typeof item.tolerance === 'number' ? item.tolerance : 0;
      if (Number.isFinite(userNum) && Number.isFinite(targetNum)) {
        isCorrect = Math.abs(userNum - targetNum) <= tol + 1e-9;
      }
    }
  }

  return {
    correct: isCorrect ? 1 : 0,
    total: 1,
    userAnswer: trimmed,
    correctAnswer: item.answer,
    isCorrect,
  };
}

export function countAnswered(partKey, item, answers = {}) {
  if (!item) return { answered: 0, total: 0 };

  if (partKey === 'part1') {
    const answered = item.statements.filter((st) => Boolean(answers[st.id])).length;
    return { answered, total: item.statements.length };
  }

  if (partKey === 'part2') {
    const answered = item.questions.filter((q) => Boolean(answers[q.id])).length;
    return { answered, total: item.questions.length };
  }

  if (partKey === 'part3') {
    const answered = item.prompts.filter((p) => Boolean(answers[p.id])).length;
    return { answered, total: item.prompts.length };
  }

  if (partKey === 'part4') {
    const val = typeof answers === 'string' ? answers : answers?.answer;
    const answered = typeof val === 'string' && val.trim().length > 0 ? 1 : 0;
    return { answered, total: 1 };
  }

  return { answered: 0, total: 0 };
}
