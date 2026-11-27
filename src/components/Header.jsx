import { useEffect, useState } from 'react';
import {
  FileText,
  BookOpen,
  GitCompareArrows,
  PenLine,
  Timer,
  FlaskConical,
  Award,
  AlertCircle,
  X,
} from 'lucide-react';
import { PART_THEMES } from '../utils/theme';

export const PARTS = [
  {
    key: 'part1',
    shortTitle: 'Part 1',
    label: 'Part 1: Đúng / Sai',
    subtitle: 'Đọc dữ kiện Hóa học & đánh giá 4 nhận định a, b, c, d (Đúng / Sai)',
    icon: FileText,
  },
  {
    key: 'part2',
    shortTitle: 'Part 2',
    label: 'Part 2: Đọc hiểu',
    subtitle: 'Phân tích thí nghiệm / quy trình / bảng số liệu (3 câu A, B, C, D)',
    icon: BookOpen,
  },
  {
    key: 'part3',
    shortTitle: 'Part 3',
    label: 'Part 3: Ghép đôi',
    subtitle: 'Ghép 4 nội dung Cột A với 6 lựa chọn A–F ở Cột B',
    icon: GitCompareArrows,
  },
  {
    key: 'part4',
    shortTitle: 'Part 4',
    label: 'Part 4: Trả lời ngắn',
    subtitle: 'Tính toán & nhập kết quả ngắn gọn (hỗ trợ dấu phẩy hoặc chấm)',
    icon: PenLine,
  },
  {
    key: 'mock',
    shortTitle: 'Thi thử',
    label: '⏱️ Tự luyện (55 phút)',
    subtitle: 'Đề tổng hợp 25 câu • 55 phút • Thang 150 điểm',
    icon: Timer,
  },
];

const ATOMIC_MASSES = [
  { sym: 'H', mass: '1' },
  { sym: 'C', mass: '12' },
  { sym: 'N', mass: '14' },
  { sym: 'O', mass: '16' },
  { sym: 'Na', mass: '23' },
  { sym: 'Mg', mass: '24' },
  { sym: 'Al', mass: '27' },
  { sym: 'S', mass: '32' },
  { sym: 'Cl', mass: '35,5' },
  { sym: 'K', mass: '39' },
  { sym: 'Ca', mass: '40' },
  { sym: 'Fe', mass: '56' },
  { sym: 'Cu', mass: '64' },
  { sym: 'Br', mass: '80' },
  { sym: 'Ag', mass: '108' },
  { sym: 'Ba', mass: '137' },
];

export function formatTimeMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function Header({
  activePart,
  onSelectPart,
  counts,
  completedMap,
  mockStatus,
  mockSecondsLeft,
}) {
  const [showAtomicModal, setShowAtomicModal] = useState(false);

  useEffect(() => {
    if (!showAtomicModal) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setShowAtomicModal(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showAtomicModal]);

  const totalItems =
    (counts.part1 || 0) +
    (counts.part2 || 0) +
    (counts.part3 || 0) +
    (counts.part4 || 0);
  const totalDone =
    (completedMap.part1?.length || 0) +
    (completedMap.part2?.length || 0) +
    (completedMap.part3?.length || 0) +
    (completedMap.part4?.length || 0);

  const isLowTime = mockStatus === 'running' && mockSecondsLeft < 300;
  const isExamLocked = activePart === 'mock' && mockStatus === 'running';
  const activeTheme = PART_THEMES[activePart] || PART_THEMES.part1;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    V-SAT Chemistry Practice
                  </h1>
                  <span className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-50/80 px-2.5 py-0.5 text-[11px] font-medium italic text-rose-600">
                    - JiKhoa With Love -
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isExamLocked
                    ? 'Chế độ phòng thi tập trung • Không gợi ý • 25 câu (55 phút)'
                    : 'Luyện thi Hóa học GDPT 2018 chuẩn Ma trận V-SAT • Thang 150 điểm'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAtomicModal((v) => !v)}
                aria-expanded={showAtomicModal}
                title="Tra cứu nhanh nguyên tử khối chuẩn đầu đề thi V-SAT"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 cursor-pointer"
              >
                <span>🧪 Nguyên tử khối</span>
              </button>

              {mockStatus === 'running' && (
                <button
                  type="button"
                  onClick={() => onSelectPart('mock')}
                  title="Đồng hồ đếm ngược bài thi thử"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    isExamLocked ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    isLowTime
                      ? 'border-red-500 bg-red-600 text-white shadow-sm shadow-red-200 animate-pulse'
                      : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  {isLowTime ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <Timer className="h-4 w-4" />
                  )}
                  <span>Thời gian còn lại: {formatTimeMMSS(mockSecondsLeft)}</span>
                </button>
              )}

              {isExamLocked ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                  ⏱️ Đang làm bài thi thử
                </span>
              ) : (
                <div
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${activeTheme.pillBadge}`}
                >
                  <Award className={`h-4 w-4 ${activeTheme.accentIcon}`} />
                  <span>
                    Kho đề: <strong>{totalDone}/{totalItems}</strong> bài
                  </span>
                </div>
              )}
            </div>
          </div>

          {!isExamLocked && (
            <nav
              aria-label="Chọn phần thi V-SAT"
              className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
            >
              {PARTS.map((part) => {
                const Icon = part.icon;
                const theme = PART_THEMES[part.key] || PART_THEMES.part1;
                const isActive = activePart === part.key;
                const isMock = part.key === 'mock';
                const doneCount = completedMap[part.key]?.length || 0;
                const totalCount = counts[part.key] || 0;

                return (
                  <button
                    key={part.key}
                    type="button"
                    onClick={() => onSelectPart(part.key)}
                    className={`group flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer sm:px-3 sm:py-2.5 ${
                      isMock ? 'col-span-2 sm:col-span-1' : ''
                    } ${isActive ? theme.navActive : theme.navIdle}`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <Icon
                        className={`hidden h-4 w-4 shrink-0 sm:block ${
                          isActive ? theme.navIconActive : theme.navIconIdle
                        }`}
                      />
                      <span className="truncate text-[11px] font-semibold sm:text-xs xl:text-[13px]">
                        {part.label}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2 sm:text-[11px] ${
                        isActive ? theme.navBadgeActive : theme.navBadgeIdle
                      }`}
                    >
                      {isMock
                        ? mockStatus === 'running'
                          ? formatTimeMMSS(mockSecondsLeft)
                          : '55p'
                        : `${doneCount}/${totalCount}`}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {/* Atomic Mass Quick Lookup Modal */}
      {showAtomicModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setShowAtomicModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tra cứu nguyên tử khối"
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🧪</span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Bảng tra cứu Nguyên tử khối (amu)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Theo chuẩn dữ kiện đầu đề thi V-SAT Hóa học
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAtomicModal(false)}
                aria-label="Đóng hộp tra cứu"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-4">
              {ATOMIC_MASSES.map((el) => (
                <div
                  key={el.sym}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs sm:text-sm"
                >
                  <span className="font-bold text-sky-700">{el.sym}</span>
                  <span className="font-semibold text-slate-800">{el.mass}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-sky-900">
              <p>
                <strong>Hằng số thường dùng:</strong> Điều kiện chuẩn (25 °C, 1 bar):{' '}
                <code className="font-semibold">Vₘ = 24,79 L/mol</code> • Hằng số Faraday:{' '}
                <code className="font-semibold">F = 96 500 C/mol</code>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
