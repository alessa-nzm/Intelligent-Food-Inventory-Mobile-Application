import { X, Clock, Users, CheckCircle2, Circle } from 'lucide-react';
import { Recipe } from '../../types';
import { RecipeImage } from '../ui/RecipeImage';

export interface EvaluatedRecipe {
  recipe: Recipe;
  matchedIngredients: {
    name: string;
    amount: string;
    matchedItemName: string;
    isExpiringSoon: boolean;
  }[];
  missingIngredients: {
    name: string;
    amount: string;
  }[];
  matchRatio: number;
  blockedByAllergies: string[];
}

interface RecipeDetailModalProps {
  evaluated: EvaluatedRecipe | null;
  onClose: () => void;
}

export function RecipeDetailModal({ evaluated, onClose }: RecipeDetailModalProps) {
  if (!evaluated) return null;
  const { recipe, matchedIngredients, missingIngredients } = evaluated;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-ink/50 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-detail-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-up w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <RecipeImage
            src={recipe.imageUrl}
            alt={recipe.title}
            title={recipe.title}
            cuisine={recipe.cuisine}
            fallbackTone={recipe.fallbackTone}
            className="aspect-[16/9] w-full sm:rounded-t-3xl"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-md hover:bg-white transition-colors cursor-pointer"
            aria-label="Close recipe details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
              <span>{recipe.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span>{recipe.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                {recipe.prepMinutes} min
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="h-3.5 w-3.5" />
                {recipe.servings} servings
              </span>
            </div>
            <h2 id="recipe-detail-title" className="mt-2 text-2xl font-bold text-ink tracking-tight">
              {recipe.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{recipe.description}</p>
          </div>

          {/* Ingredients Split */}
          <div className="rounded-2xl bg-warm-white border border-border-soft p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-semibold text-ink">Ingredients</h3>
              <span className="text-xs font-medium text-forest tabular-nums">
                {matchedIngredients.length} of {recipe.ingredients.length} in your kitchen
              </span>
            </div>

            <ul className="space-y-2.5">
              {matchedIngredients.map((ing) => (
                <li
                  key={ing.name}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-forest mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium text-ink">{ing.name}</span>
                      <span className="block text-xs text-ink-muted">
                        Matched with {ing.matchedItemName}
                        {ing.isExpiringSoon ? ' (expiring soon)' : ''}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-ink-muted tabular-nums shrink-0">{ing.amount}</span>
                </li>
              ))}

              {missingIngredients.map((ing) => (
                <li
                  key={ing.name}
                  className="flex items-start justify-between gap-3 text-sm text-ink-muted"
                >
                  <div className="flex items-start gap-2.5">
                    <Circle className="h-4 w-4 text-border-soft mt-0.5 shrink-0" />
                    <span>{ing.name}</span>
                  </div>
                  <span className="text-xs text-ink-subtle tabular-nums shrink-0">{ing.amount}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Preparation Instructions */}
          <div>
            <h3 className="text-base font-semibold text-ink mb-3">Preparation instructions</h3>
            <ol className="space-y-3">
              {recipe.instructions.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-3.5 text-sm leading-relaxed text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-light text-xs font-semibold text-forest tabular-nums mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-ink-muted">{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-2 border-t border-border-soft flex items-center justify-between gap-3">
            <p className="text-xs text-ink-subtle">
              Allergen notes:{' '}
              {recipe.allergens.length > 0 ? recipe.allergens.join(', ') : 'None listed'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
