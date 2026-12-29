import { useState, useMemo } from 'react';
import { Clock, Users, ShieldCheck, Search, X, ArrowUpRight } from 'lucide-react';
import { AllergyEntry, FoodItem } from '../../types';
import { SAMPLE_RECIPES } from '../../data/mockData';
import { getExpiryStatus } from '../../utils/dateUtils';
import { RecipeImage } from '../ui/RecipeImage';
import { EvaluatedRecipe, RecipeDetailModal } from './RecipeDetailModal';

interface RecipeRecommendationsProps {
  items: FoodItem[];
  allergies: AllergyEntry[];
  onManageAllergies: () => void;
}

export function RecipeRecommendations({
  items,
  allergies,
  onManageAllergies,
}: RecipeRecommendationsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'best' | 'quick'>('all');
  const [activeRecipe, setActiveRecipe] = useState<EvaluatedRecipe | null>(null);

  const { safeRecipes, excludedCount, excludedAllergenNames } = useMemo(() => {
    const activeItems = items.filter((item) => getExpiryStatus(item.expiryDate) !== 'expired');
    const normalizedAllergies = allergies.map((a) => a.name.trim().toLowerCase()).filter(Boolean);

    const safe: EvaluatedRecipe[] = [];
    const triggeredAllergens = new Set<string>();
    let hiddenCount = 0;

    for (const recipe of SAMPLE_RECIPES) {
      const blockedBy: string[] = [];

      for (const allergyName of normalizedAllergies) {
        const matchesAllergenList = recipe.allergens.some(
          (al) => al.includes(allergyName) || allergyName.includes(al)
        );
        const matchesIngredientName = recipe.ingredients.some((ing) =>
          ing.name.toLowerCase().includes(allergyName)
        );
        if (matchesAllergenList || matchesIngredientName) {
          const original = allergies.find(
            (a) => a.name.trim().toLowerCase() === allergyName
          )?.name;
          const label = original || allergyName;
          blockedBy.push(label);
          triggeredAllergens.add(label);
        }
      }

      if (blockedBy.length > 0) {
        hiddenCount += 1;
        continue;
      }

      const matchedIngredients: EvaluatedRecipe['matchedIngredients'] = [];
      const missingIngredients: EvaluatedRecipe['missingIngredients'] = [];

      for (const ing of recipe.ingredients) {
        const matchedItem = activeItems.find((item) => {
          const lowerItem = item.name.toLowerCase();
          return ing.keywords.some((kw) => lowerItem.includes(kw));
        });

        if (matchedItem) {
          matchedIngredients.push({
            name: ing.name,
            amount: ing.amount,
            matchedItemName: matchedItem.name,
            isExpiringSoon: getExpiryStatus(matchedItem.expiryDate) === 'soon',
          });
        } else {
          missingIngredients.push({ name: ing.name, amount: ing.amount });
        }
      }

      const matchRatio =
        recipe.ingredients.length > 0
          ? matchedIngredients.length / recipe.ingredients.length
          : 0;

      safe.push({
        recipe,
        matchedIngredients,
        missingIngredients,
        matchRatio,
        blockedByAllergies: [],
      });
    }

    safe.sort((a, b) => {
      if (b.matchRatio !== a.matchRatio) return b.matchRatio - a.matchRatio;
      return a.recipe.prepMinutes - b.recipe.prepMinutes;
    });

    return {
      safeRecipes: safe,
      excludedCount: hiddenCount,
      excludedAllergenNames: Array.from(triggeredAllergens),
    };
  }, [items, allergies]);

  const displayedRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safeRecipes.filter((entry) => {
      const matchesQuery =
        !q ||
        entry.recipe.title.toLowerCase().includes(q) ||
        entry.recipe.cuisine.toLowerCase().includes(q) ||
        entry.recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
      if (!matchesQuery) return false;
      if (filterMode === 'best') return entry.matchRatio >= 0.6;
      if (filterMode === 'quick') return entry.recipe.prepMinutes <= 20;
      return true;
    });
  }, [safeRecipes, searchQuery, filterMode]);

  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Recipe recommendations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Suggested from your fresh inventory using local prototype matching.
          </p>
        </div>

        <button
          type="button"
          onClick={onManageAllergies}
          className="min-h-[42px] self-start sm:self-auto flex items-center gap-2 rounded-2xl border border-border-soft bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-forest hover:bg-sage-light transition-colors cursor-pointer whitespace-nowrap"
        >
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            {allergies.length === 0
              ? 'Set allergies'
              : `${allergies.length} allerg${allergies.length === 1 ? 'y' : 'ies'} active`}
          </span>
        </button>
      </div>

      {/* Allergy Guard Quiet Summary */}
      {excludedCount > 0 && (
        <div className="rounded-2xl bg-beige-light border border-beige-dark/60 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 text-sm text-ink">
            <ShieldCheck className="h-4 w-4 text-forest shrink-0" />
            <span>
              <strong className="font-semibold tabular-nums">{excludedCount}</strong>{' '}
              {excludedCount === 1 ? 'recipe hidden' : 'recipes hidden'} based on your allergy
              profile ({excludedAllergenNames.join(', ')}).
            </span>
          </div>
          <button
            type="button"
            onClick={onManageAllergies}
            className="text-xs font-semibold text-forest hover:underline cursor-pointer whitespace-nowrap"
          >
            Edit allergies
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipes or ingredients..."
            className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-white pl-11 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-forest transition-colors"
            aria-label="Search recipes"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-ink-subtle hover:text-ink cursor-pointer"
              aria-label="Clear recipe search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-2xl bg-white border border-border-soft self-start sm:self-auto">
          {[
            { id: 'all' as const, label: 'All safe' },
            { id: 'best' as const, label: 'Best match' },
            { id: 'quick' as const, label: '20 min or less' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-forest text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      {displayedRecipes.length === 0 ? (
        <div className="rounded-3xl bg-white border border-border-soft p-10 text-center">
          <p className="text-base font-semibold text-ink">No safe recipes match your filters</p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Try clearing your search, switching filters, or reviewing your saved allergies.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterMode('all');
            }}
            className="mt-5 min-h-[44px] rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer"
          >
            Show all safe recipes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {displayedRecipes.map((entry) => {
            const { recipe, matchedIngredients } = entry;
            const hasUrgentMatch = matchedIngredients.some((m) => m.isExpiringSoon);

            return (
              <article
                key={recipe.id}
                onClick={() => setActiveRecipe(entry)}
                className="group cursor-pointer rounded-3xl bg-white border border-border-soft overflow-hidden flex flex-col hover:border-sage transition-colors"
              >
                <RecipeImage
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  title={recipe.title}
                  cuisine={recipe.cuisine}
                  fallbackTone={recipe.fallbackTone}
                  className="aspect-[4/3] w-full"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span>{recipe.cuisine}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {recipe.prepMinutes}m
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="h-3.5 w-3.5" />
                        {recipe.servings}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-lg font-bold text-ink leading-snug group-hover:text-forest transition-colors">
                      {recipe.title}
                    </h2>

                    <p className="mt-1.5 text-sm text-ink-muted line-clamp-2 leading-relaxed">
                      {recipe.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-border-soft space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-forest tabular-nums">
                        {matchedIngredients.length}/{recipe.ingredients.length} ingredients ready
                      </span>
                      {hasUrgentMatch && (
                        <span className="font-medium text-status-soon">Uses expiring item</span>
                      )}
                    </div>

                    {matchedIngredients.length > 0 && (
                      <p className="text-xs text-ink-subtle line-clamp-1">
                        In stock: {matchedIngredients.map((m) => m.name).join(', ')}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveRecipe(entry);
                      }}
                      className="w-full min-h-[42px] flex items-center justify-center gap-1.5 rounded-2xl bg-warm-white hover:bg-sage-light text-sm font-semibold text-forest transition-colors cursor-pointer"
                    >
                      <span>View recipe</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <RecipeDetailModal
        evaluated={activeRecipe}
        onClose={() => setActiveRecipe(null)}
      />
    </div>
  );
}
