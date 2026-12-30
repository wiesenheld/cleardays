import { useCallback, useEffect, useState } from 'react';
import type { AppState, Counter, Settings } from './types';
import { createDemoState, freshState, loadState, saveState } from './lib/state';
import { dateKey } from './lib/time';
import { uid } from './lib/utils';
import { displayCounterName, substanceName } from './data/substances';
import { setLanguage, t, tn } from './i18n';
import { navigate, useRoute } from './hooks/useRoute';
import { Onboarding, type OnboardingResult } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Detail } from './screens/Detail';
import { Journey } from './screens/Journey';
import { Settings as SettingsScreen } from './screens/Settings';
import { TabBar } from './components/TabBar';
import { Toast, type ToastData } from './components/Toast';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState() ?? freshState());
  const route = useRoute();
  const [toast, setToast] = useState<ToastData | null>(null);
  const language = state.settings.language;

  // Keep module-level translations in sync before children render.
  setLanguage(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  }, [language]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const finishOnboarding = (result: OnboardingResult) => {
    const nowMs = Date.now();
    const counters: Counter[] = result.selections.map(({ template, startedAtMs }) => ({
      id: uid('counter'),
      substanceId: template.id,
      name: substanceName(template),
      icon: template.icon,
      color: template.color,
      startedAt: new Date(startedAtMs).toISOString(),
      createdAt: new Date(nowMs).toISOString(),
      resets: [],
    }));
    setState((prev) => ({
      ...prev,
      counters,
      settings: {
        ...prev.settings,
        onboarded: true,
        isDemo: false,
        name: result.name,
      },
    }));
    navigate('/home', { replace: true });
    showToast(tn('toast.clockOne', 'toast.clockOther', counters.length));
  };

  const loadDemo = () => {
    setState(createDemoState(Date.now(), language));
    navigate('/home');
    showToast(t('toast.demoLoaded'));
  };

  const clearAll = () => {
    setState(freshState(language));
    navigate('/home', { replace: true });
  };

  const makePledge = () => {
    const nowMs = Date.now();
    setState((prev) => {
      const key = dateKey(nowMs);
      if (prev.pledges[key]) return prev;
      return { ...prev, pledges: { ...prev.pledges, [key]: new Date(nowMs).toISOString() } };
    });
    showToast(t('toast.pledge'));
  };

  const addCounter = (counter: Counter) => {
    setState((prev) => ({ ...prev, counters: [counter, ...prev.counters] }));
    showToast(t('toast.counterTicking', { name: displayCounterName(counter) }));
  };

  const saveCounter = (updated: Counter) => {
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) => (c.id === updated.id ? updated : c)),
    }));
    showToast(t('toast.saved'));
  };

  const resetCounter = (id: string, note: string) => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) => {
        if (c.id !== id) return c;
        return {
          ...c,
          startedAt: nowIso,
          resets: [
            ...c.resets,
            {
              id: uid('reset'),
              at: nowIso,
              previousStart: c.startedAt,
              previousStreakMs: Math.max(0, nowMs - new Date(c.startedAt).getTime()),
              note: note.trim() ? note.trim().slice(0, 280) : undefined,
            },
          ],
        };
      }),
    }));
  };

  const deleteCounter = (id: string) => {
    setState((prev) => ({ ...prev, counters: prev.counters.filter((c) => c.id !== id) }));
    showToast(t('toast.counterRemoved'));
  };

  const updateSettings = (patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  if (!state.settings.onboarded) {
    return (
      <div className="app-stage">
        <div className="app-frame is-onboarding">
          <Onboarding onFinish={finishOnboarding} onDemo={loadDemo} onLanguageChange={(next) => updateSettings({ language: next })} />
        </div>
      </div>
    );
  }

  const activeCounter = route.name === 'counter' ? state.counters.find((c) => c.id === route.id) : undefined;

  return (
    <div className="app-stage">
      <div className="app-frame">
        {route.name === 'home' && (
          <Home
            counters={state.counters}
            settings={state.settings}
            pledges={state.pledges}
            onPledge={makePledge}
            onAddCounter={addCounter}
          />
        )}

        {route.name === 'journey' && (
          <Journey
            counters={state.counters}
            currency={state.settings.currency}
            pledgeCount={Object.keys(state.pledges).length}
          />
        )}

        {route.name === 'settings' && (
          <SettingsScreen
            settings={state.settings}
            counters={state.counters}
            onUpdateSettings={updateSettings}
            onLoadDemo={loadDemo}
            onClearAll={clearAll}
          />
        )}

        {route.name === 'counter' && (
          <Detail
            key={route.id}
            counter={activeCounter}
            currency={state.settings.currency}
            onSave={saveCounter}
            onReset={resetCounter}
            onDelete={deleteCounter}
            onToast={showToast}
          />
        )}

        <TabBar route={route} />
        <Toast toast={toast} onDone={dismissToast} />
      </div>
    </div>
  );
}
