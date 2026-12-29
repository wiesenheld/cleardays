import { House, Route, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import type { Route as AppRoute } from '../types';
import { navigate } from '../hooks/useRoute';

interface TabDef {
  key: 'home' | 'journey' | 'settings';
  label: string;
  icon: LucideIcon;
  path: '/home' | '/journey' | '/settings';
}

const TABS: TabDef[] = [
  { key: 'home', label: 'Today', icon: House, path: '/home' },
  { key: 'journey', label: 'Journey', icon: Route, path: '/journey' },
  { key: 'settings', label: 'Settings', icon: SlidersHorizontal, path: '/settings' },
];

export function TabBar({ route }: { route: AppRoute }) {
  const activeKey = route.name === 'counter' ? 'home' : route.name;
  return (
    <nav className="tabbar" aria-label="Primary navigation">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            className={`tab-item${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => navigate(tab.path)}
          >
            <Icon size={19} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
