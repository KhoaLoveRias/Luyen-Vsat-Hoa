import { FlaskConical, Check, X, BookOpenCheck } from 'lucide-react';
import HintBox from './HintBox';
import DataTable from './DataTable';
import { PART_THEMES } from '../utils/theme';
import { CHEM_TOPICS } from '../utils/topics';

export default function Part1View({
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
  const theme = PART_THEMES.part1;
  const topicLabel = CHEM_TOPICS[item.topic] || item.topic;
  const resultMap = new Map((gradeResult?.results || []).map((r) => [r.id, r]));

  const handleSelect = (stId, val) => {
    if (isRevealed) return;
    onChange({
      ...answers,
      [stId]: val,
    });
  };

  return (
    <div id={anchorId || undefined} className="space-y-4 scroll-mt-44">
      {questionNumber !== null && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/90 bg-sky-50/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sky-600 px-2.5 py-0.5 text-xs font-bold text-white">
              Câu {questionNumber}
            </span>
            <span className="text-xs font-medium text-sky-900 sm:text-sm">
              {item.title}
            </span>
          </div>
          {scoreBadge}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Chemistry Context Card */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-sky-200/80 bg-sky-50 px-5 py-3.5 text-sky-950">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                  <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{topicLabel}</span>
                </span>
              </div>
              <h2 className="mt-2.5 text-base font-bold tracking-tight sm:text-lg">
                {item.title}
              </h2>
            </div>

            <div className="p-5">
              <div className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-800 sm:text-[15px]">
                {item.context}
              </div>
              <DataTable table={item.table} />
            </div>
          </div>
        </div>

        {/* Right: 4 Statements Đúng / Sai */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  Đánh giá nhận định (Đúng / Sai)
                </h3>
                <p className="text-xs text-slate-500">
                  Dựa vào dữ kiện Hóa học bên cạnh, chọn Đúng hoặc Sai cho từng ý a, b, c, d.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {item.statements.map((st) => {
                const selected = answers?.[st.id] ?? null;
                const res = resultMap.get(st.id);

                let rowStyle = 'border-slate-200 bg-white';
                if (isRevealed && res) {
                  rowStyle = res.isCorrect
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-rose-300 bg-rose-50/70';
                }

                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border p-4 transition-colors ${rowStyle}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex-1 text-sm font-medium leading-relaxed text-slate-800">
                        <span
                          className={`mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${theme.numberBadge}`}
                        >
                          {st.id}
                        </span>
                        {st.text}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {['T', 'F'].map((val) => {
                          const isChosen = selected === val;
                          const label = val === 'T' ? 'Đúng' : 'Sai';

                          let btnCls = `border-slate-200 bg-white text-slate-700 ${theme.hoverBtn}`;
                          if (!isRevealed && isChosen) {
                            btnCls = theme.selectedBtn;
                          } else if (isRevealed && res) {
                            if (val === res.correctAnswer && isChosen) {
                              btnCls = 'border-emerald-600 bg-emerald-600 text-white';
                            } else if (isChosen && !res.isCorrect) {
                              btnCls = 'border-rose-600 bg-rose-600 text-white';
                            } else if (val === res.correctAnswer && !res.isCorrect) {
                              btnCls =
                                'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-400';
                            } else {
                              btnCls = 'border-slate-200 bg-white/70 text-slate-400';
                            }
                          }

                          return (
                            <button
                              key={val}
                              type="button"
                              disabled={isRevealed}
                              onClick={() => handleSelect(st.id, val)}
                              className={`min-w-[72px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                                isRevealed ? 'cursor-default' : 'cursor-pointer'
                              } ${btnCls}`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {showHints && !isRevealed && (
                      <HintBox key={`${item.id}-${st.id}`} hint={st.hint} className="mt-2.5" />
                    )}

                    {isRevealed && res && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                        {res.isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <Check className="h-3.5 w-3.5" /> Chính xác
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                            <X className="h-3.5 w-3.5" />
                            {res.userAnswer ? 'Chưa đúng' : 'Chưa chọn'} — Đáp án chuẩn:{' '}
                            <strong className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800">
                              {res.correctAnswer === 'T' ? 'ĐÚNG' : 'SAI'}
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
        </div>
      </div>

      {/* Vietnamese Explanation Section (Only after grading) */}
      {isRevealed && (
        <section className="rounded-2xl border border-sky-200/90 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpenCheck className="h-5 w-5 text-sky-600" />
            <h3 className="text-base font-bold text-slate-900">
              Giải thích chi tiết{questionNumber ? ` – Câu ${questionNumber}` : ''}
            </h3>
          </div>

          <div className="space-y-3">
            {item.statements.map((st) => {
              const res = resultMap.get(st.id);
              return (
                <div
                  key={st.id}
                  className={`rounded-xl border p-3.5 text-sm ${
                    res?.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">Ý {st.id}:</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        st.answer === 'T'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {st.answer === 'T' ? 'ĐÚNG' : 'SAI'}
                    </span>
                    <span className="text-xs italic text-slate-500">{st.text}</span>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-slate-700">
                    {st.explanation}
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
