import {
  Apple,
  Beef,
  Milk,
  Wheat,
  Package,
  Droplets,
} from 'lucide-react';
import { FoodCategory } from '../../types';

interface CategoryIconProps {
  category: FoodCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'h-5 w-5' }: CategoryIconProps) {
  switch (category) {
    case 'Fruits and Vegetables':
      return <Apple className={className} />;
    case 'Meat and Seafood':
      return <Beef className={className} />;
    case 'Dairy Products and Eggs':
      return <Milk className={className} />;
    case 'Grains and Bakery':
      return <Wheat className={className} />;
    case 'Canned and Packaged Foods':
      return <Package className={className} />;
    case 'Condiments':
      return <Droplets className={className} />;
  }
}

export function getCategoryShortLabel(category: FoodCategory): string {
  switch (category) {
    case 'Fruits and Vegetables':
      return 'Produce';
    case 'Meat and Seafood':
      return 'Meat & Fish';
    case 'Dairy Products and Eggs':
      return 'Dairy & Eggs';
    case 'Grains and Bakery':
      return 'Grains';
    case 'Canned and Packaged Foods':
      return 'Pantry';
    case 'Condiments':
      return 'Condiments';
  }
}

export function getCategorySurfaceClasses(category: FoodCategory): string {
  switch (category) {
    case 'Fruits and Vegetables':
      return 'bg-[#E9F2E7] text-[#2F6138]';
    case 'Meat and Seafood':
      return 'bg-[#F8EAE6] text-[#943B2E]';
    case 'Dairy Products and Eggs':
      return 'bg-[#F7F1DF] text-[#7D5E18]';
    case 'Grains and Bakery':
      return 'bg-[#F1E8D9] text-[#6E532B]';
    case 'Canned and Packaged Foods':
      return 'bg-[#EBECE6] text-[#4C5947]';
    case 'Condiments':
      return 'bg-[#ECEEE8] text-[#355E45]';
  }
}
