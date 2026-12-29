export type FoodCategory =
  | 'Fruits and Vegetables'
  | 'Meat and Seafood'
  | 'Dairy Products and Eggs'
  | 'Grains and Bakery'
  | 'Canned and Packaged Foods'
  | 'Condiments';

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Fruits and Vegetables',
  'Meat and Seafood',
  'Dairy Products and Eggs',
  'Grains and Bakery',
  'Canned and Packaged Foods',
  'Condiments',
];

export const FOOD_UNITS: string[] = [
  'pcs',
  'kg',
  'g',
  'L',
  'ml',
  'pack',
  'can',
  'bottle',
  'jar',
  'bunch',
  'loaf',
  'box',
  'dozen',
];

export type ExpiryStatus = 'expired' | 'soon' | 'fresh';

export type AppTab = 'home' | 'inventory' | 'expiry' | 'recipes' | 'profile';

export interface FoodItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: FoodCategory;
  expiryDate: string; // YYYY-MM-DD
  addedAt: string; // YYYY-MM-DD
  notes?: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string; // Prototype local state only
  kitchenName: string;
  joinedDate: string;
}

export interface AllergyEntry {
  id: string;
  name: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  notes?: string;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  keywords: string[]; // Lowercase tokens used for inventory matching
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium';
  imageUrl?: string;
  fallbackTone: 'sage' | 'beige';
  ingredients: RecipeIngredient[];
  allergens: string[]; // Lowercase allergen tokens checked against user allergy profile
  instructions: string[];
  cuisine: string;
}

export interface SimulatedScanPreset {
  id: string;
  label: string;
  rawText: string;
  extracted: {
    name: string;
    quantity: number;
    unit: string;
    category: FoodCategory;
    expiryOffsetDays: number;
  };
}

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}
