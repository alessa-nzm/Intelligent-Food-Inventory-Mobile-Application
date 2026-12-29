import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  ScanLine,
  Pencil,
  Trash2,
  AlertCircle,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { FOOD_CATEGORIES, FoodCategory, FoodItem } from '../../types';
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

interface FoodInventoryProps {
  items: FoodItem[];
  onOpenAddModal: () => void;
  onOpenScanner: () => void;
  onEditItem: (item: FoodItem) => void;
  onDeleteItem: (item: FoodItem) => void;
}

export function FoodInventory({
  items,
  onOpenAddModal,
  onOpenScanner,
  onEditItem,
  onDeleteItem,
}: FoodInventoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'All'>('All');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = items.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.notes?.toLowerCase().includes(query) ?? false);
      return matchesCat && matchesQuery;
    });
    return sortByEarliestExpiry(matched);
  }, [items, searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: items.length };
    for (const cat of FOOD_CATEGORIES) {
      counts[cat] = items.filter((i) => i.category === cat).length;
    }
    return counts;
  }, [items]);

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Food inventory
          </h1>
          <p className="mt-1 text-sm text-ink-muted tabular-nums">
            {items.length} household item{items.length === 1 ? '' : 's'} across 6 categories.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[44px] flex items-center gap-2 rounded-2xl border border-border-soft bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige-light/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="h-4 w-4 text-forest shrink-0" />
            <span>Scan label</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="min-h-[44px] flex items-center gap-2 rounded-2xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add item</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search food name, category, or notes..."
          className="w-full min-h-[48px] rounded-2xl border border-border-soft bg-white pl-11 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-forest transition-colors"
          aria-label="Search inventory items"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-ink-subtle hover:text-ink cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Filter Buttons */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap"
        role="tablist"
        aria-label="Filter by food category"
      >
        {(['All', ...FOOD_CATEGORIES] as const).map((cat) => {
          const isActive = selectedCategory === cat;
          const label = cat === 'All' ? 'All categories' : cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                isActive
                  ? 'bg-forest text-white border-forest font-semibold'
                  : 'bg-white text-ink-muted border-border-soft hover:border-sage hover:text-ink'
              }`}
            >
              <span>{label}</span>
              <span
                className={`tabular-nums text-xs ${
                  isActive ? 'text-white/80' : 'text-ink-subtle'
                }`}
              >
                {categoryCounts[cat] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inventory Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-border-soft p-10 text-center">
          <p className="text-base font-semibold text-ink">No matching food items</p>
          <p className="mt-1.5 text-sm text-ink-muted">
            {searchQuery || selectedCategory !== 'All'
              ? 'Try another search term or switch back to all categories.'
              : 'Add your first food item or use the label scanner to get started.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="min-h-[44px] rounded-2xl border border-border-soft bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-warm-white transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="min-h-[44px] rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer"
            >
              Add food item
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredItems.map((item) => {
            const days = getDaysRemaining(item.expiryDate);
            const status = getExpiryStatus(item.expiryDate);

            return (
              <article
                key={item.id}
                className="group rounded-3xl bg-white border border-border-soft p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-sage transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${getCategorySurfaceClasses(
                      item.category
                    )}`}
                  >
                    <CategoryIcon category={item.category} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-ink leading-snug truncate">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-ink tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryShortLabel(item.category)}</span>
                    </p>
                    {item.notes && (
                      <p className="mt-1.5 text-xs text-ink-subtle line-clamp-2">{item.notes}</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-border-soft flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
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
                      <span className="tabular-nums">{getRemainingDaysLabel(days)}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-ink-subtle tabular-nums">
                      Expires {formatShortDate(item.expiryDate)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-sage-light hover:text-forest transition-colors cursor-pointer"
                      aria-label={`Edit ${item.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-status-expired-bg hover:text-status-expired transition-colors cursor-pointer"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
