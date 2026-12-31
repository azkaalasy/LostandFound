import {
  CreditCard,
  KeyRound,
  LayoutGrid,
  Package,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { ItemCategory } from '../../types';

interface CategoryIconProps {
  category: ItemCategory | 'Semua';
  className?: string;
}

export function CategoryIcon({ category, className = 'h-4 w-4' }: CategoryIconProps) {
  switch (category) {
    case 'Semua':
      return <LayoutGrid className={className} />;
    case 'Elektronik':
      return <Smartphone className={className} />;
    case 'Kartu':
      return <CreditCard className={className} />;
    case 'Dompet':
      return <Wallet className={className} />;
    case 'Kunci':
      return <KeyRound className={className} />;
    default:
      return <Package className={className} />;
  }
}
