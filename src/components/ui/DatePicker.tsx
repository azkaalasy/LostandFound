import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatShortDate, toDateInputValue } from '../../utils/format';

interface DatePickerProps {
  value: string; // YYYY-MM-DD or ''
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  /** Render compactly inside filter panels */
  size?: 'sm' | 'md';
  /** Align popover on sm+ viewports */
  align?: 'left' | 'right';
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function parseDateValue(val: string): Date | null {
  if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return null;
  const [y, m, d] = val.split('-').map(Number);
  return new Date(y, m - 1, d);
}

interface CalendarCell {
  date: Date;
  iso: string;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: CalendarCell[] = [];

  // Previous month trailing days
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex, -i);
    cells.push({ date: d, iso: toDateInputValue(d), inCurrentMonth: false });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({ date: d, iso: toDateInputValue(d), inCurrentMonth: true });
  }

  // Trailing next month days to complete 6 rows (or clean multiple of 7)
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let day = 1; day <= trailing; day++) {
      const d = new Date(year, monthIndex + 1, day);
      cells.push({ date: d, iso: toDateInputValue(d), inCurrentMonth: false });
    }
  }

  return cells;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Pilih tanggal',
  ariaLabel = 'Pilih tanggal',
  size = 'sm',
  align = 'left',
}: DatePickerProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const todayIso = useMemo(() => toDateInputValue(new Date()), []);
  const initialDate = useMemo(() => parseDateValue(value) ?? new Date(), [value]);

  const [open, setOpen] = useState(false);
  const [draftValue, setDraftValue] = useState(value);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  // Sync draft & viewed month when opening picker
  useEffect(() => {
    if (open) {
      setDraftValue(value);
      const target = parseDateValue(value) ?? new Date();
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
  }, [open, value]);

  // Close on outside click & Escape key
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const minYear = Math.min(2024, currentYear - 2, viewYear);
    const maxYear = Math.max(2028, currentYear + 2, viewYear);
    const list: number[] = [];
    for (let y = minYear; y <= maxYear; y++) {
      list.push(y);
    }
    return list;
  }, [viewYear]);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePickDate = (iso: string) => {
    // Only highlight draft date; wait for "Terapkan" to apply filter & close
    setDraftValue(iso);
  };

  const handleClear = () => {
    setDraftValue('');
    onChange('');
    setOpen(false);
  };

  const handleApply = () => {
    onChange(draftValue);
    setOpen(false);
  };

  const triggerPadding = size === 'md' ? 'py-2.5 pl-9 pr-9 text-xs md:text-sm' : 'py-2 pl-9 pr-8 text-xs';

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`relative flex w-full items-center rounded-xl border bg-white text-left font-medium transition-all ${triggerPadding} ${
          open
            ? 'border-[#1D6FE8] ring-2 ring-[#1D6FE8]/15'
            : 'border-slate-200 hover:border-slate-300'
        } ${value ? 'text-slate-800' : 'text-slate-400'}`}
      >
        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <span className="truncate">{value ? formatShortDate(value) : placeholder}</span>
      </button>

      {value && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChange('');
          }}
          aria-label="Hapus tanggal terpilih"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Popup Kalender */}
      {open && (
        <>
          {/* Subtle backdrop only on mobile (< 640px) */}
          <div
            className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] sm:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label="Kalender pemilih tanggal"
            className={`z-50 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl animate-scale-in
              fixed inset-x-4 top-1/2 -translate-y-1/2 mx-auto w-auto max-w-[320px]
              sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:translate-y-0 sm:w-[300px] sm:mx-0
              ${align === 'right' ? 'sm:right-0 sm:left-auto' : 'sm:left-0 sm:right-auto'}
            `}
          >
            {/* Header 3 Bagian Sejajar: Dropdown Tahun (kiri) | Nama Bulan (tengah) | Panah Kiri/Kanan (kanan) */}
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-slate-100 pb-3">
              {/* Pojok Kiri: Dropdown Tahun */}
              <div className="relative">
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  aria-label="Pilih tahun"
                  className="appearance-none rounded-lg border border-slate-200 bg-slate-50 py-1 pl-2.5 pr-6 text-xs font-bold text-slate-800 hover:border-[#BFDBFE] focus:border-[#1D6FE8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6FE8]/15 cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>

              {/* Tengah: Nama Bulan Saja */}
              <p className="truncate text-center text-sm font-bold text-slate-900">
                {MONTH_NAMES_ID[viewMonth]}
              </p>

              {/* Kanan: Tombol Panah Kiri & Kanan */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Bulan sebelumnya"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D6FE8] active:scale-95 transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Bulan berikutnya"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D6FE8] active:scale-95 transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mt-2.5 grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS_ID.map((day) => (
                <span
                  key={day}
                  className="py-1 text-[10.5px] font-bold uppercase tracking-wide text-slate-400"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((cell) => {
                const isSelected = cell.iso === draftValue;
                const isToday = cell.iso === todayIso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => handlePickDate(cell.iso)}
                    aria-label={formatShortDate(cell.iso)}
                    aria-pressed={isSelected}
                    className={`flex h-8 w-full items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#1D6FE8] text-white shadow-sm'
                        : isToday
                        ? 'bg-[#EFF6FF] text-[#1D6FE8] ring-1 ring-[#93C5FD] hover:bg-[#DBEAFE]'
                        : cell.inCurrentMonth
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-slate-300 hover:bg-slate-50 hover:text-slate-500'
                    }`}
                  >
                    {cell.date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Footer: Hapus (Clear) & Terapkan (Apply) */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition-colors"
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="rounded-lg bg-[#1D6FE8] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#195EC9] transition-colors"
              >
                Terapkan
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
