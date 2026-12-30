import { ChartLine, House, Settings, type LucideIcon } from 'lucide-react';
import type { Route as AppRoute } from '../types';
import { navigate } from '../hooks/useRoute';
import { t, type TranslationKey } from '../i18n';

interface TabDef {
  key: 'home' | 'journey' | 'settings';
  labelKey: TranslationKey;
  icon: LucideIcon;
  path: '/home' | '/journey' | '/settings';
}

const TABS: TabDef[] = [
  { key: 'home', labelKey: 'nav.today', icon: House, path: '/home' },
  { key: 'journey', labelKey: 'nav.journey', icon: ChartLine, path: '/journey' },
  { key: 'settings', labelKey: 'nav.settings', icon: Settings, path: '/settings' },
];

export function TabBar({ route }: { route: AppRoute }) {
  const activeKey = route.name === 'counter' ? 'home' : route.name;
  return (
    <nav className="tabbar" aria-label={t('nav.aria')}>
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
            <Icon size={23} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
            <span>{t(tab.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
