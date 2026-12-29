import { useState, useEffect, FormEvent } from 'react';
import { X, Trash2 } from 'lucide-react';
import {
  FOOD_CATEGORIES,
  FOOD_UNITS,
  FoodCategory,
  FoodItem,
} from '../../types';
import { getOffsetDateString, toDateInputValue } from '../../utils/dateUtils';

interface FoodItemModalProps {
  isOpen: boolean;
  editingItem: FoodItem | null;
  onClose: () => void;
  onSave: (itemData: Omit<FoodItem, 'id' | 'addedAt'>, existingId?: string) => void;
  onDeleteRequest?: (item: FoodItem) => void;
}

export function FoodItemModal({
  isOpen,
  editingItem,
  onClose,
  onSave,
  onDeleteRequest,
}: FoodItemModalProps) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [category, setCategory] = useState<FoodCategory>('Fruits and Vegetables');
  const [expiryDate, setExpiryDate] = useState(getOffsetDateString(5));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setQuantity(String(editingItem.quantity));
      setUnit(editingItem.unit);
      setCategory(editingItem.category);
      setExpiryDate(editingItem.expiryDate);
      setNotes(editingItem.notes || '');
    } else {
      setName('');
      setQuantity('1');
      setUnit('pcs');
      setCategory('Fruits and Vegetables');
      setExpiryDate(getOffsetDateString(5));
      setNotes('');
    }
    setError('');
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const numericQty = Number(quantity);

    if (trimmedName.length < 2) {
      setError('Please enter a food name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }
    if (!expiryDate) {
      setError('Please select an expiry date.');
      return;
    }

    onSave(
      {
        name: trimmedName,
        quantity: numericQty,
        unit,
        category,
        expiryDate,
        notes: notes.trim() || undefined,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/45 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-up w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-soft sm:hidden" />

        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 id="food-modal-title" className="text-xl font-bold text-ink">
              {editingItem ? 'Edit food item' : 'Add food item'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {editingItem
                ? `Added on ${editingItem.addedAt}`
                : 'Fill in details to keep your inventory up to date.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-ink-subtle hover:bg-warm-white hover:text-ink transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="item-name" className="block text-sm font-medium text-ink mb-1.5">
              Food name
            </label>
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Fresh Broccoli"
              className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="item-qty" className="block text-sm font-medium text-ink mb-1.5">
                Quantity
              </label>
              <input
                id="item-qty"
                type="number"
                min="0.1"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink tabular-nums focus:bg-white focus:border-forest transition-colors"
                required
              />
            </div>

            <div>
              <label htmlFor="item-unit" className="block text-sm font-medium text-ink mb-1.5">
                Unit
              </label>
              <select
                id="item-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink focus:bg-white focus:border-forest transition-colors"
              >
                {FOOD_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="item-category" className="block text-sm font-medium text-ink mb-1.5">
              Category
            </label>
            <select
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FoodCategory)}
              className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink focus:bg-white focus:border-forest transition-colors"
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="item-expiry" className="block text-sm font-medium text-ink">
                Expiry date
              </label>
              <button
                type="button"
                onClick={() => setExpiryDate(toDateInputValue(new Date()))}
                className="text-xs font-medium text-forest hover:underline cursor-pointer"
              >
                Set today
              </button>
            </div>
            <input
              id="item-expiry"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink tabular-nums focus:bg-white focus:border-forest transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="item-notes" className="block text-sm font-medium text-ink mb-1.5">
              Notes (optional)
            </label>
            <textarea
              id="item-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Storage shelf, opened date, or reminder"
              className="w-full rounded-2xl border border-border-soft bg-warm-white/60 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors resize-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-status-expired-bg px-3.5 py-2.5 text-xs font-medium text-status-expired" role="alert">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-between gap-3">
            {editingItem && onDeleteRequest ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDeleteRequest(editingItem);
                }}
                className="min-h-[46px] flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-status-expired hover:bg-status-expired-bg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] rounded-2xl border border-border-soft bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-warm-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[46px] rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer whitespace-nowrap"
              >
                {editingItem ? 'Save changes' : 'Add to inventory'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
