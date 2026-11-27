import { gradePart1, gradePart2, gradePart3, gradePart4 } from './grading.js';
import { CHEM_TOPICS } from './topics.js';

export const MOCK_DURATION_SECONDS = 55 * 60; // 3300s (55 phút)

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks `count` unique items while prioritizing topic diversity across the GDPT 2018 curriculum.
 */
function sampleDiverse(arr, count) {
  const pool = shuffle(arr);
  const picked = [];
  const pickedIds = new Set();
  const usedTopics = new Set();

  for (const item of pool) {
    if (picked.length >= count) break;
    if (!usedTopics.has(item.topic)) {
      picked.push(item);
      pickedIds.add(item.id);
      usedTopics.add(item.topic);
    }
  }

  for (const item of pool) {
    if (picked.length >= count) break;
    if (!pickedIds.has(item.id)) {
      picked.push(item);
      pickedIds.add(item.id);
    }
  }

  return picked;
}

export function generateMockExam(bank) {
  return {
    id: `mock-chem-${Date.now()}`,
    part1Items: sampleDiverse(bank.part1, 9),   // Câu 1–9 (54đ)
    part2Items: sampleDiverse(bank.part2, 2),   // Câu 10–12 & Câu 13–15 (36đ)
    part3Items: sampleDiverse(bank.part3, 5),   // Câu 16–20 (30đ)
    part4Items: sampleDiverse(bank.part4, 5),   // Câu 21–25 (30đ)
  };
}

export function createEmptyMockAnswers() {
  return {
    part1: {}, // { [itemIdx]: { a: 'T', ... } }
    part2: {}, // { [clusterIdx]: { 1: 'A', ... } }
    part3: {}, // { [itemIdx]: { 1: 'A', ... } }
    part4: {}, // { [itemIdx]: '1,24' }
  };
}

/**
 * V-SAT True/False 4-statement scoring rule:
 * 0 -> 0, 1 -> 1, 2 -> 2, 3 -> 3, 4 -> 6
 */
export function scoreTf4(correctCount) {
  const table = [0, 1, 2, 3, 6];
  return table[correctCount] ?? 0;
}

export function formatScore(num) {
  if (Number.isInteger(num)) return String(num);
  return num.toFixed(1).replace(/\.0$/, '');
}

export function ratePart(score, maxScore) {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (pct < 50) return { label: 'Yếu', tier: 'weak', pct: Math.round(pct) };
  if (pct < 80) return { label: 'Khá', tier: 'fair', pct: Math.round(pct) };
  return { label: 'Tốt', tier: 'good', pct: Math.round(pct) };
}

export function getMockQuestionAnswerStatus(exam, answers) {
  if (!exam) return { statuses: {}, answeredQuestions: 0 };

  const statuses = {};
  let answeredQuestions = 0;

  // Q1–Q9: Part 1 (9 items)
  exam.part1Items.forEach((item, idx) => {
    const qNum = idx + 1;
    const ans = answers?.part1?.[idx] || {};
    const count = item.statements.filter((st) => Boolean(ans[st.id])).length;
    if (count === 4) {
      statuses[qNum] = 'done';
      answeredQuestions += 1;
    } else if (count > 0) {
      statuses[qNum] = 'partial';
    } else {
      statuses[qNum] = 'empty';
    }
  });

  // Q10–Q15: Part 2 (2 clusters × 3 MCQs)
  exam.part2Items.forEach((cluster, cIdx) => {
    const cAns = answers?.part2?.[cIdx] || {};
    cluster.questions.forEach((q, qIdx) => {
      const qNum = 10 + cIdx * 3 + qIdx;
      if (cAns[q.id]) {
        statuses[qNum] = 'done';
        answeredQuestions += 1;
      } else {
        statuses[qNum] = 'empty';
      }
    });
  });

  // Q16–Q20: Part 3 Matching 4×6 (5 tables)
  exam.part3Items.forEach((item, idx) => {
    const qNum = 16 + idx;
    const ans = answers?.part3?.[idx] || {};
    const count = item.prompts.filter((p) => Boolean(ans[p.id])).length;
    if (count === 4) {
      statuses[qNum] = 'done';
      answeredQuestions += 1;
    } else if (count > 0) {
      statuses[qNum] = 'partial';
    } else {
      statuses[qNum] = 'empty';
    }
  });

  // Q21–Q25: Part 4 Short Answer (5 items)
  exam.part4Items.forEach((_, idx) => {
    const qNum = 21 + idx;
    const val = answers?.part4?.[idx];
    if (typeof val === 'string' && val.trim().length > 0) {
      statuses[qNum] = 'done';
      answeredQuestions += 1;
    } else {
      statuses[qNum] = 'empty';
    }
  });

  return { statuses, answeredQuestions };
}

export function gradeMockExam(exam, answers) {
  const questionScores = {};
  const topicLostPoints = new Map();

  const recordTopicLoss = (topic, lost) => {
    if (lost > 0 && topic) {
      topicLostPoints.set(topic, (topicLostPoints.get(topic) || 0) + lost);
    }
  };

  // Part 1 (Q1–Q9, max 54)
  let part1Score = 0;
  const part1Grades = exam.part1Items.map((item, idx) => {
    const res = gradePart1(item, answers?.part1?.[idx] || {});
    const pts = scoreTf4(res.correct);
    part1Score += pts;
    questionScores[idx + 1] = pts;
    recordTopicLoss(item.topic, 6 - pts);
    return res;
  });

  // Part 2 (Q10–Q15, max 36)
  let part2Score = 0;
  const part2Grades = exam.part2Items.map((cluster, cIdx) => {
    const res = gradePart2(cluster, answers?.part2?.[cIdx] || {});
    res.results.forEach((r, qIdx) => {
      const qNum = 10 + cIdx * 3 + qIdx;
      const pts = r.isCorrect ? 6 : 0;
      part2Score += pts;
      questionScores[qNum] = pts;
      recordTopicLoss(cluster.topic, 6 - pts);
    });
    return res;
  });

  // Part 3 (Q16–Q20, max 30)
  let part3Score = 0;
  const part3Grades = exam.part3Items.map((item, idx) => {
    const res = gradePart3(item, answers?.part3?.[idx] || {});
    const pts = res.correct * 1.5;
    part3Score += pts;
    questionScores[16 + idx] = pts;
    recordTopicLoss(item.topic, 6 - pts);
    return res;
  });

  // Part 4 (Q21–Q25, max 30)
  let part4Score = 0;
  const part4Grades = exam.part4Items.map((item, idx) => {
    const res = gradePart4(item, answers?.part4?.[idx] || '');
    const pts = res.isCorrect ? 6 : 0;
    part4Score += pts;
    questionScores[21 + idx] = pts;
    recordTopicLoss(item.topic, 6 - pts);
    return res;
  });

  const totalScore = part1Score + part2Score + part3Score + part4Score;

  const partBreakdown = [
    {
      key: 'part1',
      title: 'Part 1: Đúng / Sai (Câu 1–9)',
      score: part1Score,
      maxScore: 54,
      ...ratePart(part1Score, 54),
    },
    {
      key: 'part2',
      title: 'Part 2: Đọc hiểu & Phân tích dữ liệu (Câu 10–15)',
      score: part2Score,
      maxScore: 36,
      ...ratePart(part2Score, 36),
    },
    {
      key: 'part3',
      title: 'Part 3: Ghép đôi Matching 4×6 (Câu 16–20)',
      score: part3Score,
      maxScore: 30,
      ...ratePart(part3Score, 30),
    },
    {
      key: 'part4',
      title: 'Part 4: Trả lời ngắn (Câu 21–25)',
      score: part4Score,
      maxScore: 30,
      ...ratePart(part4Score, 30),
    },
  ];

  // Personalized Chemistry study advice
  const adviceList = [];
  const sortedByPct = [...partBreakdown].sort((a, b) => a.pct - b.pct);
  const weakOrFair = sortedByPct.filter((p) => p.tier !== 'good');

  if (weakOrFair.length === 0) {
    adviceList.push(
      'Phong độ xuất sắc! Cả 4 phần đều đạt mức Tốt (từ 80% trở lên). Hãy giữ vững nhịp bấm giờ 55 phút và kiểm tra kỹ các lỗi làm tròn hoặc đọc nhầm đơn vị để chinh phục điểm tối đa 150/150.'
    );
  } else {
    const weakNames = weakOrFair
      .filter((p) => p.tier === 'weak')
      .map((p) => p.title.split(':')[0]);

    if (weakNames.length > 0) {
      adviceList.push(
        `Ưu tiên củng cố ngay ${weakNames.join(', ')} (đang ở mức Yếu dưới 50%) bằng cách chuyển sang từng tab luyện lẻ tương ứng và bật nút “💡 Gợi ý” để ôn lại công thức trọng tâm.`
      );
    } else {
      adviceList.push(
        `Chưa có phần nào bị Yếu, nhưng bạn cần tăng tốc ở các phần mức Khá (${weakOrFair
          .map((p) => p.title.split(':')[0])
          .join(', ')}) để bứt phá lên nhóm điểm cao.`
      );
    }
  }

  // Top weak Chemistry topics
  const weakestTopics = [...topicLostPoints.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key]) => CHEM_TOPICS[key] || key);

  if (weakestTopics.length > 0) {
    adviceList.push(
      `Các chuyên đề Hóa học cần ưu tiên ôn lại theo bài thi này: ${weakestTopics.join('; ')}.`
    );
  }

  if (part1Score < 54 * 0.8) {
    adviceList.push(
      'Part 1 (Đúng/Sai, tối đa 54đ): Nhớ thang điểm phân hóa của V-SAT (đúng 4/4 ý được trọn 6đ, sai 1 ý tụt còn 3đ). Đọc kỹ từ khóa tuyệt đối ("luôn", "tất cả", "chỉ"), điều kiện phản ứng và kiểm tra lại phép tính định lượng ở các ý tính toán.'
    );
  }

  if (part2Score < 36 * 0.8) {
    adviceList.push(
      'Part 2 (Đọc hiểu dữ liệu, tối đa 36đ): Với các bài phổ IR/MS, quy trình công nghiệp hoặc thí nghiệm chuẩn độ, hãy gạch chân các số liệu đầu vào (nhiệt độ, hiệu suất, nồng độ) trước khi bấm máy tính.'
    );
  }

  if (part3Score < 30 * 0.8) {
    adviceList.push(
      'Part 3 (Ghép đôi 4×6, tối đa 30đ): Hoàn thành các cặp lý thuyết chắc chắn trước để loại trừ phương án nhiễu ở Cột B, sau đó tập trung giải nhanh ý tính toán số 4.'
    );
  }

  if (part4Score < 30 * 0.8) {
    adviceList.push(
      'Part 4 (Trả lời ngắn, tối đa 30đ): Kiểm tra thật kỹ yêu cầu làm tròn (hàng đơn vị, phần mười hay phần trăm), đơn vị đo (g, kg, giờ, V, M, %) và dấu âm cho biến thiên enthalpy tỏa nhiệt (ΔᵣH°₂₉₈ < 0).'
    );
  }

  return {
    totalScore,
    maxScore: 150,
    overallPct: Math.round((totalScore / 150) * 100),
    part1Grades,
    part2Grades,
    part3Grades,
    part4Grades,
    questionScores,
    partBreakdown,
    adviceList,
  };
}
