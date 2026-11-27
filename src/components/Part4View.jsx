import { BookOpenCheck, Check, PenLine, X } from 'lucide-react';
import HintBox from './HintBox';
import DataTable from './DataTable';
import { PART_THEMES } from '../utils/theme';
import { CHEM_TOPICS } from '../utils/topics';

export default function Part4View({
  item,
  answers,
  isRevealed,
  gradeResult,
  onChange,
  questionNumber = null,
  anchorId = null,
  scoreBadge = null,
  showHints = true,
}) {
  const theme = PART_THEMES.part4;
  const topicLabel = CHEM_TOPICS[item.topic] || item.topic;

  const value =
    typeof answers === 'string'
      ? answers
      : typeof answers?.answer === 'string'
        ? answers.answer
        : '';

  const res = gradeResult?.results?.[0] ?? gradeResult ?? null;
  const isCorrect = Boolean(res?.isCorrect);

  const handleInputChange = (nextVal) => {
    if (isRevealed) return;
    if (typeof answers === 'string') {
      onChange(nextVal);
    } else {
      onChange({
        ...answers,
        answer: nextVal,
      });
    }
  };

  let inputCls = `border-violet-300 bg-white text-slate-900 ${theme.focusRing}`;
  if (isRevealed && res) {
    inputCls = isCorrect
      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
      : 'border-rose-500 bg-rose-50 text-rose-900 font-bold';
  }

  return (
    <div id={anchorId || undefined} className="space-y-4 scroll-mt-44">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {questionNumber !== null && (
              <span className="rounded-lg bg-violet-600 px-2.5 py-0.5 text-xs font-bold text-white">
                Câu {questionNumber}
              </span>
            )}
            <PenLine className="h-5 w-5 text-violet-600" />
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {item.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              {topicLabel}
            </span>
            {scoreBadge}
          </div>
        </div>

        {/* Question Prompt & Optional Table */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 sm:p-5 sm:text-[15px]">
          <p className="whitespace-pre-line">{item.question}</p>
          <DataTable table={item.table} />
        </div>

        {/* Answer Input Box (font-size >= 16px across all breakpoints to avoid iPhone zoom) */}
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-violet-100 bg-violet-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`short-answer-${item.id}-${questionNumber ?? 'solo'}`}
              className="text-sm font-bold text-slate-800"
            >
              Trả lời:
            </label>
            <input
              id={`short-answer-${item.id}-${questionNumber ?? 'solo'}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={isRevealed}
              placeholder="Nhập kết quả..."
              value={value}
              onChange={(e) => handleInputChange(e.target.value)}
              className={`w-44 rounded-xl border px-3.5 py-2 text-center text-base font-semibold transition focus:outline-none sm:w-48 ${inputCls}`}
            />
            {item.unit && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-700">
                {item.unit}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Hỗ trợ cả dấu phẩy (<code>,</code>) và dấu chấm (<code>.</code>) thập phân.
          </p>
        </div>

        {isRevealed && res && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {isCorrect ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                <Check className="h-4 w-4" /> Chính xác (Đáp án chuẩn: {item.answer}
                {item.unit ? ` ${item.unit}` : ''})
              </span>
            ) : (
              <span className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-rose-700">
                <X className="h-4 w-4" />
                {value.trim() ? `Bạn nhập: “${value.trim()}”` : 'Chưa nhập đáp án'} — Đáp án
                chuẩn:{' '}
                <strong className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-800">
                  {item.answer}
                  {item.unit ? ` ${item.unit}` : ''}
                </strong>
              </span>
            )}
          </div>
        )}

        {showHints && !isRevealed && (
          <HintBox key={`${item.id}-hint`} hint={item.hint} className="mt-4" />
        )}
      </div>

      {/* Detailed Vietnamese Explanation */}
      {isRevealed && (
        <section className="rounded-2xl border border-violet-200/90 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpenCheck className="h-5 w-5 text-violet-600" />
            <h3 className="text-base font-bold text-slate-900">
              Lời giải chi tiết{questionNumber ? ` – Câu ${questionNumber}` : ''}
            </h3>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {item.explanation}
          </p>
        </section>
      )}
    </div>
  );
}
