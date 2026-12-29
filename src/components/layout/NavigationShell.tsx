import { ReactNode } from 'react';
import {
  Home,
  Package,
  CalendarClock,
  ChefHat,
  UserRound,
  ScanLine,
  Leaf,
} from 'lucide-react';
import { AppTab } from '../../types';

interface NavigationShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenScanner: () => void;
  kitchenName: string;
  userName: string;
  alertCount: number;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'expiry', label: 'Expiry', icon: CalendarClock },
  { id: 'recipes', label: 'Recipes', icon: ChefHat },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

const TAB_TITLES: Record<AppTab, string> = {
  home: 'DapurKu',
  inventory: 'Inventory',
  expiry: 'Expiry Monitor',
  recipes: 'Recipes',
  profile: 'Profile & Allergies',
};

export function NavigationShell({
  activeTab,
  onSelectTab,
  onOpenScanner,
  kitchenName,
  userName,
  alertCount,
  children,
}: NavigationShellProps) {
  return (
    <div className="min-h-screen bg-warm-white text-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-white border-r border-border-soft px-4 py-6">
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-forest leading-none">
              DapurKu
            </div>
            <div className="mt-1 text-xs text-ink-muted truncate">{kitchenName}</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5 flex-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  isActive
                    ? 'bg-sage-light text-forest font-semibold'
                    : 'text-ink-muted hover:bg-warm-white hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'expiry' && alertCount > 0 && (
                  <span className="tabular-nums text-xs font-semibold text-status-expired">
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-5 border-t border-border-soft space-y-3">
          <button
            type="button"
            onClick={onOpenScanner}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-2xl bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-forest-dark active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="h-4 w-4 shrink-0" />
            <span>Scan Food Label</span>
          </button>
          <div className="px-2 text-xs text-ink-subtle truncate">
            Signed in as <span className="font-medium text-ink-muted">{userName}</span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Sticky Header (56px) */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-warm-white/95 backdrop-blur-md border-b border-border-soft px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-ink truncate">
              {TAB_TITLES[activeTab]}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[40px] flex items-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-dark active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Scan food label"
          >
            <ScanLine className="h-3.5 w-3.5 shrink-0" />
            <span>Scan</span>
          </button>
        </header>

        {/* Scrollable Content Region */}
        <main className="flex-1 px-4 pt-5 pb-24 lg:px-10 lg:py-8 lg:pb-12 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (64px) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-soft pb-safe"
        aria-label="Bottom navigation"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-forest' : 'text-ink-subtle hover:text-ink'
                }`}
              >
                <div className="relative">
                  <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.3 : 1.75} />
                  {item.id === 'expiry' && alertCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-status-expired px-1 text-[10px] font-bold text-white tabular-nums">
                      {alertCount > 9 ? '9+' : alertCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
                {isActive && (
                  <span
                    className="absolute bottom-1 h-1 w-5 rounded-full bg-forest"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
