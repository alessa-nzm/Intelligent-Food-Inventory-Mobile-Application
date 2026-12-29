import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  CalendarDays,
  List,
} from 'lucide-react';
import { ExpiryStatus, FoodItem } from '../../types';
import {
  formatFullDate,
  formatShortDate,
  getDaysRemaining,
  getExpiryStatus,
  getMonthGrid,
  getRemainingDaysLabel,
  sortByEarliestExpiry,
  toDateInputValue,
} from '../../utils/dateUtils';
import {
  CategoryIcon,
  getCategoryShortLabel,
  getCategorySurfaceClasses,
} from '../ui/CategoryIcon';

interface ExpiryMonitoringProps {
  items: FoodItem[];
  onEditItem: (item: FoodItem) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ExpiryMonitoring({ items, onEditItem }: ExpiryMonitoringProps) {
  const today = new Date();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpiryStatus>('all');
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(toDateInputValue(today));

  const sortedItems = useMemo(() => sortByEarliestExpiry(items), [items]);

  const counts = useMemo(() => {
    let expired = 0;
    let soon = 0;
    let fresh = 0;
    for (const item of items) {
      const s = getExpiryStatus(item.expiryDate);
      if (s === 'expired') expired += 1;
      else if (s === 'soon') soon += 1;
      else fresh += 1;
    }
    return { all: items.length, expired, soon, fresh };
  }, [items]);

  const visibleListItems = useMemo(() => {
    if (statusFilter === 'all') return sortedItems;
    return sortedItems.filter((item) => getExpiryStatus(item.expiryDate) === statusFilter);
  }, [sortedItems, statusFilter]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, FoodItem[]>();
    for (const item of sortedItems) {
      const existing = map.get(item.expiryDate) ?? [];
      existing.push(item);
      map.set(item.expiryDate, existing);
    }
    return map;
  }, [sortedItems]);

  const monthCells = useMemo(
    () => getMonthGrid(calendarYear, calendarMonth),
    [calendarYear, calendarMonth]
  );

  const monthLabel = new Date(calendarYear, calendarMonth, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const selectedDateItems = itemsByDate.get(selectedDateStr) ?? [];

  const goPrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarYear((y) => y - 1);
      setCalendarMonth(11);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarYear((y) => y + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Header + Mobile View Switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Expiry monitoring
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Sorted by earliest expiry date so you can prioritize what to use next.
          </p>
        </div>

        {/* Toggle on mobile/tablet; on xl both sit side-by-side */}
        <div className="inline-flex lg:hidden rounded-2xl bg-white border border-border-soft p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`min-h-[40px] flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'list' ? 'bg-forest text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Timeline</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`min-h-[40px] flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'calendar' ? 'bg-forest text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {/* Status Filter Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3" role="tablist" aria-label="Filter by expiry status">
        {[
          { key: 'all' as const, label: 'All items', count: counts.all, tone: 'text-ink' },
          { key: 'expired' as const, label: 'Expired', count: counts.expired, tone: 'text-status-expired' },
          { key: 'soon' as const, label: 'Expiring soon', count: counts.soon, tone: 'text-status-soon' },
          { key: 'fresh' as const, label: 'Fresh', count: counts.fresh, tone: 'text-status-fresh' },
        ].map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-forest bg-sage-light'
                  : 'border-border-soft bg-white hover:border-sage'
              }`}
            >
              <div className="text-xs font-medium text-ink-muted">{tab.label}</div>
              <div className={`mt-1 text-2xl font-bold tabular-nums leading-none ${tab.tone}`}>
                {tab.count}
              </div>
            </button>
          );
        })}
      </div>

      {/* Content Layout: Dual column on lg+, switched on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sorted Expiry List */}
        <section
          className={`lg:col-span-6 rounded-3xl bg-white border border-border-soft p-5 sm:p-6 ${
            viewMode === 'calendar' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-ink">By earliest expiry</h2>
            <span className="text-xs text-ink-muted tabular-nums">
              {visibleListItems.length} item{visibleListItems.length === 1 ? '' : 's'}
            </span>
          </div>

          {visibleListItems.length === 0 ? (
            <div className="rounded-2xl bg-warm-white p-8 text-center">
              <p className="text-sm font-semibold text-ink">No items in this group</p>
              <p className="mt-1 text-xs text-ink-muted">
                Choose another filter to inspect the rest of your pantry.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-soft">
              {visibleListItems.map((item) => {
                const days = getDaysRemaining(item.expiryDate);
                const status = getExpiryStatus(item.expiryDate);

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateStr(item.expiryDate);
                        const d = new Date(`${item.expiryDate}T00:00:00`);
                        setCalendarYear(d.getFullYear());
                        setCalendarMonth(d.getMonth());
                        onEditItem(item);
                      }}
                      className="w-full py-3.5 -mx-2 px-2 rounded-2xl hover:bg-warm-white/70 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer min-h-[62px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${getCategorySurfaceClasses(
                            item.category
                          )}`}
                        >
                          <CategoryIcon category={item.category} className="h-[18px] w-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ink truncate">{item.name}</div>
                          <div className="mt-0.5 text-xs text-ink-muted flex items-center gap-1.5 flex-wrap">
                            <span className="tabular-nums">
                              {item.quantity} {item.unit}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{getCategoryShortLabel(item.category)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatShortDate(item.expiryDate)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            status === 'expired'
                              ? 'text-status-expired'
                              : status === 'soon'
                                ? 'text-status-soon'
                                : 'text-status-fresh'
                          }`}
                        >
                          {status === 'expired' && <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                          {status === 'soon' && <Clock className="h-3.5 w-3.5 shrink-0" />}
                          {status === 'fresh' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                          <span>
                            {status === 'expired'
                              ? 'Expired'
                              : status === 'soon'
                                ? 'Soon'
                                : 'Fresh'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                          {getRemainingDaysLabel(days)}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Interactive Expiry Calendar */}
        <section
          className={`lg:col-span-6 space-y-4 ${
            viewMode === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-ink">{monthLabel}</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-soft bg-white text-ink hover:bg-warm-white transition-colors cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCalendarYear(now.getFullYear());
                    setCalendarMonth(now.getMonth());
                    setSelectedDateStr(toDateInputValue(now));
                  }}
                  className="min-h-[40px] rounded-xl border border-border-soft bg-white px-3 text-xs font-semibold text-ink hover:bg-warm-white transition-colors cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-soft bg-white text-ink hover:bg-warm-white transition-colors cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-xs font-medium text-ink-subtle py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthCells.map((cell) => {
                const dayItems = itemsByDate.get(cell.dateStr) ?? [];
                const isSelected = cell.dateStr === selectedDateStr;
                const hasExpired = dayItems.some(
                  (i) => getExpiryStatus(i.expiryDate) === 'expired'
                );
                const hasSoon = dayItems.some(
                  (i) => getExpiryStatus(i.expiryDate) === 'soon'
                );

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDateStr(cell.dateStr)}
                    className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-2xl transition-colors cursor-pointer tabular-nums ${
                      isSelected
                        ? 'bg-forest text-white font-semibold'
                        : cell.isToday
                          ? 'bg-sage-light text-forest font-semibold'
                          : cell.isCurrentMonth
                            ? 'text-ink hover:bg-warm-white'
                            : 'text-ink-subtle/50 hover:bg-warm-white/60'
                    }`}
                  >
                    <span className="text-sm">{cell.dayNumber}</span>
                    {dayItems.length > 0 && (
                      <span
                        className={`mt-1 h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : hasExpired
                              ? 'bg-status-expired'
                              : hasSoon
                                ? 'bg-status-soon'
                                : 'bg-sage-dark'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quiet Legend */}
            <div className="mt-4 pt-4 border-t border-border-soft flex items-center gap-4 flex-wrap text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-expired" aria-hidden="true" />
                Expired
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-soon" aria-hidden="true" />
                Expiring soon
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sage-dark" aria-hidden="true" />
                Fresh
              </span>
            </div>
          </div>

          {/* Selected Date Items Panel */}
          <div className="rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-semibold text-ink">
                {formatFullDate(selectedDateStr)}
              </h3>
              <span className="text-xs text-ink-muted tabular-nums">
                {selectedDateItems.length} expiring
              </span>
            </div>

            {selectedDateItems.length === 0 ? (
              <p className="text-sm text-ink-muted py-2">
                No food items are scheduled to expire on this date.
              </p>
            ) : (
              <ul className="divide-y divide-border-soft">
                {selectedDateItems.map((item) => {
                  const status = getExpiryStatus(item.expiryDate);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="w-full py-3 -mx-2 px-2 rounded-2xl hover:bg-warm-white transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ink truncate">{item.name}</div>
                          <div className="text-xs text-ink-muted tabular-nums">
                            {item.quantity} {item.unit} · {item.category}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            status === 'expired'
                              ? 'text-status-expired'
                              : status === 'soon'
                                ? 'text-status-soon'
                                : 'text-status-fresh'
                          }`}
                        >
                          {status === 'expired'
                            ? 'Expired'
                            : status === 'soon'
                              ? 'Soon'
                              : 'Fresh'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
