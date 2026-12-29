import {
  Plus,
  ScanLine,
  CalendarClock,
  ChefHat,
  ArrowRight,
  AlertCircle,
  Clock,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { AppTab, AllergyEntry, FoodItem } from '../../types';
import {
  formatShortDate,
  getDaysRemaining,
  getExpiryStatus,
  getRemainingDaysLabel,
  sortByEarliestExpiry,
} from '../../utils/dateUtils';
import {
  CategoryIcon,
  getCategoryShortLabel,
  getCategorySurfaceClasses,
} from '../ui/CategoryIcon';

interface HomeDashboardProps {
  userName: string;
  items: FoodItem[];
  allergies: AllergyEntry[];
  onNavigate: (tab: AppTab) => void;
  onOpenAddModal: () => void;
  onOpenScanner: () => void;
  onSelectItem: (item: FoodItem) => void;
}

export function HomeDashboard({
  userName,
  items,
  allergies,
  onNavigate,
  onOpenAddModal,
  onOpenScanner,
  onSelectItem,
}: HomeDashboardProps) {
  const sortedItems = sortByEarliestExpiry(items);
  const expiredItems = sortedItems.filter((item) => getExpiryStatus(item.expiryDate) === 'expired');
  const expiringSoonItems = sortedItems.filter((item) => getExpiryStatus(item.expiryDate) === 'soon');
  const freshItems = sortedItems.filter((item) => getExpiryStatus(item.expiryDate) === 'fresh');

  const priorityItems = sortedItems
    .filter((item) => getExpiryStatus(item.expiryDate) !== 'fresh')
    .slice(0, 6);

  const firstName = userName.trim().split(' ')[0] || 'there';

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Greeting Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-ink-muted">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
            Good to see you, {firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {expiredItems.length > 0 || expiringSoonItems.length > 0
              ? `You have ${expiredItems.length} expired and ${expiringSoonItems.length} item${expiringSoonItems.length === 1 ? '' : 's'} expiring within 3 days.`
              : 'Your kitchen pantry looks fresh and well organized today.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="min-h-[44px] flex items-center gap-2 rounded-2xl border border-border-soft bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige-light/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 text-forest shrink-0" />
            <span>Add item</span>
          </button>
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[44px] hidden sm:flex items-center gap-2 rounded-2xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="h-4 w-4 shrink-0" />
            <span>Scan label</span>
          </button>
        </div>
      </section>

      {/* Summary Metric Strip */}
      <section aria-label="Inventory summary" className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="text-left rounded-3xl bg-white border border-border-soft p-4 sm:p-5 hover:border-sage transition-colors cursor-pointer flex flex-col justify-between min-h-[116px]"
        >
          <div className="flex items-center justify-between gap-2 text-ink-muted">
            <span className="text-xs sm:text-sm font-medium truncate">Total items</span>
            <Package className="h-4 w-4 text-forest shrink-0 hidden sm:block" />
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-ink tabular-nums leading-none">
              {items.length}
            </div>
            <p className="mt-2 text-xs text-ink-subtle truncate">
              {freshItems.length} fresh
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('expiry')}
          className="text-left rounded-3xl bg-status-soon-bg border border-[#EEDAB8] p-4 sm:p-5 hover:border-[#D9B67E] transition-colors cursor-pointer flex flex-col justify-between min-h-[116px]"
        >
          <div className="flex items-center justify-between gap-2 text-status-soon">
            <span className="text-xs sm:text-sm font-medium truncate">Expiring soon</span>
            <Clock className="h-4 w-4 shrink-0 hidden sm:block" />
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-status-soon tabular-nums leading-none">
              {expiringSoonItems.length}
            </div>
            <p className="mt-2 text-xs text-[#7D4A10] truncate">
              Next 3 days
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('expiry')}
          className="text-left rounded-3xl bg-status-expired-bg border border-[#EBCBC7] p-4 sm:p-5 hover:border-[#D8A39D] transition-colors cursor-pointer flex flex-col justify-between min-h-[116px]"
        >
          <div className="flex items-center justify-between gap-2 text-status-expired">
            <span className="text-xs sm:text-sm font-medium truncate">Expired</span>
            <AlertCircle className="h-4 w-4 shrink-0 hidden sm:block" />
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-status-expired tabular-nums leading-none">
              {expiredItems.length}
            </div>
            <p className="mt-2 text-xs text-[#8E2F24] truncate">
              Needs review
            </p>
          </div>
        </button>
      </section>

      {/* Main 2-column Desktop Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Priority Food Items */}
        <section className="lg:col-span-8 rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Priority food items</h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                Use or review these items first, ordered by earliest expiry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expiry')}
              className="min-h-[40px] flex items-center gap-1 text-sm font-semibold text-forest hover:text-forest-dark transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {priorityItems.length === 0 ? (
            <div className="rounded-2xl bg-sage-light/60 p-8 text-center">
              <p className="text-sm font-semibold text-forest">Everything is fresh</p>
              <p className="mt-1 text-xs text-ink-muted">
                No expired or urgent items need attention right now.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-soft">
              {priorityItems.map((item) => {
                const days = getDaysRemaining(item.expiryDate);
                const status = getExpiryStatus(item.expiryDate);
                const isExpired = status === 'expired';

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-warm-white/60 -mx-2 px-2 rounded-2xl transition-colors cursor-pointer min-h-[60px]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${getCategorySurfaceClasses(
                            item.category
                          )}`}
                        >
                          <CategoryIcon category={item.category} className="h-5 w-5" />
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
                            <span>Exp {formatShortDate(item.expiryDate)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div
                          className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums whitespace-nowrap ${
                            isExpired ? 'text-status-expired' : 'text-status-soon'
                          }`}
                        >
                          {isExpired ? (
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{isExpired ? 'Expired' : 'Soon'}</span>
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

        {/* Right Column: Navigation Shortcuts + Allergy Summary */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-ink mb-4">Quick shortcuts</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="flex flex-col items-start gap-3 rounded-2xl bg-warm-white hover:bg-beige-light p-4 text-left transition-colors cursor-pointer min-h-[96px]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-forest border border-border-soft">
                  <Plus className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-ink leading-tight">Add food</span>
              </button>

              <button
                type="button"
                onClick={onOpenScanner}
                className="flex flex-col items-start gap-3 rounded-2xl bg-sage-light hover:bg-[#DDE7DD] p-4 text-left transition-colors cursor-pointer min-h-[96px]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white">
                  <ScanLine className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-forest leading-tight">Scan label</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('expiry')}
                className="flex flex-col items-start gap-3 rounded-2xl bg-warm-white hover:bg-beige-light p-4 text-left transition-colors cursor-pointer min-h-[96px]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-forest border border-border-soft">
                  <CalendarClock className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-ink leading-tight">Calendar</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('recipes')}
                className="flex flex-col items-start gap-3 rounded-2xl bg-warm-white hover:bg-beige-light p-4 text-left transition-colors cursor-pointer min-h-[96px]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-forest border border-border-soft">
                  <ChefHat className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-ink leading-tight">Recipes</span>
              </button>
            </div>
          </section>

          <section className="rounded-3xl bg-beige-light border border-beige-dark/60 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-forest">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-ink">Allergy guard</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {allergies.length === 0
                    ? 'No food allergies saved yet. Add any sensitivities to filter recipes automatically.'
                    : `Filtering recipes to exclude: ${allergies.map((a) => a.name).join(', ')}.`}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="mt-2.5 text-xs font-semibold text-forest hover:underline cursor-pointer"
                >
                  Manage allergy profile
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
