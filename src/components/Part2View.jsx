import { BookOpen, BookOpenCheck, Check, X } from 'lucide-react';
import HintBox from './HintBox';
import DataTable from './DataTable';
import { PART_THEMES } from '../utils/theme';
import { CHEM_TOPICS } from '../utils/topics';

export default function Part2View({
  item,
  answers,
  isRevealed,
  gradeResult,
  onChange,
  startNumber = 1,
  anchorPrefix = null,
  questionScores = null,
  isMockMode = false,
  showHints = true,
}) {
  const theme = PART_THEMES.part2;
  const topicLabel = CHEM_TOPICS[item.topic] || item.topic;
  const resultMap = new Map((gradeResult?.results || []).map((r) => [r.id, r]));

  const handleSelect = (qId, letter) => {
    if (isRevealed) return;
    onChange({
      ...answers,
      [qId]: letter,
    });
  };

  const renderScoreChip = (qNum) => {
    if (!isRevealed || !questionScores || questionScores[qNum] === undefined) return null;
    const pts = questionScores[qNum];
    const cls =
      pts === 6
        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
        : 'bg-rose-100 text-rose-800 border-rose-200';
    return (
      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${cls}`}>
        +{pts} / 6 điểm
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Chemistry Reading / Data Context (Sticky scrollable on desktop) */}
        <article
          className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:sticky lg:col-span-6 lg:overflow-y-auto custom-scrollbar ${
            isMockMode
              ? 'lg:top-44 lg:max-h-[calc(100vh-12.5rem)]'
              : 'lg:top-36 lg:max-h-[calc(100vh-10.5rem)]'
          }`}
        >
          <div className="mb-4 flex items-start gap-2.5 border-b border-slate-100 pb-3">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                {topicLabel}
              </span>
              <h2 className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
                {item.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Dựa vào thông tin dưới đây để trả lời Câu {startNumber} đến Câu{' '}
                {startNumber + item.questions.length - 1}
              </p>
            </div>
          </div>

          <div className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-[14px] leading-relaxed text-slate-800 sm:text-[15px]">
            {item.context}
          </div>

          <DataTable table={item.table} />
        </article>

        {/* Right: 3 Multiple Choice Questions */}
        <div className="space-y-4 lg:col-span-6">
          {item.questions.map((q, idx) => {
            const displayNum = startNumber + idx;
            const selected = answers?.[q.id] ?? null;
            const res = resultMap.get(q.id);

            let cardCls = 'border-slate-200 bg-white';
            if (isRevealed && res) {
              cardCls = res.isCorrect
                ? 'border-emerald-300 bg-emerald-50/40'
                : 'border-rose-300 bg-rose-50/40';
            }

            return (
              <div
                key={q.id}
                id={anchorPrefix ? `${anchorPrefix}${displayNum}` : undefined}
                className={`rounded-2xl border p-5 shadow-xs scroll-mt-44 ${cardCls}`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    Câu {displayNum}
                  </span>
                  {renderScoreChip(displayNum)}
                </div>

                <p className="mb-3.5 whitespace-pre-line text-sm font-semibold leading-relaxed text-slate-900 sm:text-[15px]">
                  {q.question}
                </p>

                <div className="space-y-2">
                  {['A', 'B', 'C', 'D'].map((letter) => {
                    const isChosen = selected === letter;
                    let optCls = `border-slate-200 bg-white text-slate-800 ${theme.hoverBtn}`;
                    let badgeCls = 'bg-slate-100 text-slate-700';

                    if (!isRevealed && isChosen) {
                      optCls = theme.selectedCard;
                      badgeCls = theme.selectedBadge;
                    } else if (isRevealed && res) {
                      if (letter === res.correctAnswer && isChosen) {
                        optCls =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                        badgeCls = 'bg-emerald-600 text-white';
                      } else if (isChosen && !res.isCorrect) {
                        optCls =
                          'border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400';
                        badgeCls = 'bg-rose-600 text-white';
                      } else if (letter === res.correctAnswer && !res.isCorrect) {
                        optCls = 'border-emerald-400 bg-emerald-50/70 text-emerald-950';
                        badgeCls = 'bg-emerald-600 text-white';
                      } else {
                        optCls = 'border-slate-200 bg-white/60 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => handleSelect(q.id, letter)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                          isRevealed ? 'cursor-default' : 'cursor-pointer'
                        } ${optCls}`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${badgeCls}`}
                        >
                          {letter}
                        </span>
                        <span className="leading-relaxed">{q.options[letter]}</span>
                      </button>
                    );
                  })}
                </div>

                {showHints && !isRevealed && (
                  <HintBox key={`${item.id}-${q.id}`} hint={q.hint} className="mt-3" />
                )}

                {isRevealed && res && (
                  <div className="mt-3 text-xs font-semibold">
                    {res.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Check className="h-3.5 w-3.5" /> Chính xác (Đáp án {res.correctAnswer})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <X className="h-3.5 w-3.5" />
                        {res.userAnswer ? `Bạn chọn ${res.userAnswer}` : 'Chưa chọn'} — Đáp án đúng:{' '}
                        <strong className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800">
                          {res.correctAnswer}
                        </strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Vietnamese Explanations */}
      {isRevealed && (
        <section className="space-y-3 rounded-2xl border border-emerald-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpenCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              Lời giải chi tiết – Câu {startNumber}–{startNumber + item.questions.length - 1}
            </h3>
          </div>

          <div className="space-y-2.5">
            {item.questions.map((q, idx) => {
              const displayNum = startNumber + idx;
              const res = resultMap.get(q.id);
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3.5 text-sm ${
                    res?.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">Câu {displayNum}:</span>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      Đáp án {q.answer}
                    </span>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-slate-700">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
