import { useState } from 'react';
import { ChevronDown, Globe, Heart, RotateCcw, ShieldCheck, Sparkles, Trash2, UserRound } from 'lucide-react';
import type { Counter, Settings as SettingsModel } from '../types';
import { CURRENCIES } from '../lib/format';
import { LANGUAGES, t, tn } from '../i18n';
import { BrandMark } from '../components/Brand';
import { ConfirmSheet } from '../sheets/ConfirmSheet';

interface SettingsProps {
  settings: SettingsModel;
  counters: Counter[];
  onUpdateSettings: (patch: Partial<SettingsModel>) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

type PendingAction = 'demo' | 'clear' | null;

export function Settings({ settings, counters, onUpdateSettings, onLoadDemo, onClearAll }: SettingsProps) {
  const [pending, setPending] = useState<PendingAction>(null);

  const requestDemo = () => {
    if (counters.length > 0) setPending('demo');
    else onLoadDemo();
  };

  const requestClear = () => {
    if (settings.isDemo) {
      onClearAll();
    } else {
      setPending('clear');
    }
  };

  const counterCount = `${counters.length} ${tn('settings.counterOne', 'settings.counterOther', counters.length)}`;

  return (
    <main className="screen settings-screen">
      <header className="page-head">
        <p className="eyebrow">{t('settings.eyebrow')}</p>
        <h1 className="page-title">{t('settings.title')}</h1>
        <p className="page-sub">{t('settings.lead')}</p>
      </header>

      {settings.isDemo && (
        <section className="demo-banner" aria-label={t('settings.sampleAria')}>
          <span className="demo-banner-icon" aria-hidden="true">
            <Sparkles size={17} strokeWidth={2} />
          </span>
          <div className="demo-banner-copy">
            <p className="demo-banner-title">{t('settings.sampleTitle')}</p>
            <p className="demo-banner-sub">{t('settings.sampleSub')}</p>
            <button type="button" className="demo-banner-btn" onClick={requestClear}>
              {t('settings.sampleCta')}
            </button>
          </div>
        </section>
      )}

      <section className="settings-section" aria-labelledby="you-heading">
        <h2 id="you-heading" className="settings-heading">
          {t('settings.forYou')}
        </h2>
        <div className="settings-card">
          <div className="settings-field">
            <div className="settings-row-copy">
              <span className="settings-row-icon" aria-hidden="true">
                <UserRound size={17} strokeWidth={2} />
              </span>
              <div>
                <label className="settings-label" htmlFor="settings-name">
                  {t('settings.name')}
                </label>
                <p className="settings-meta">{t('settings.nameMeta')}</p>
              </div>
            </div>
            <input
              id="settings-name"
              className="text-input settings-name-input"
              type="text"
              value={settings.name}
              onChange={(e) => onUpdateSettings({ name: e.target.value.slice(0, 24) })}
              placeholder={t('settings.namePlaceholder')}
              autoComplete="given-name"
              autoCapitalize="words"
              maxLength={24}
            />
          </div>

          <div className="settings-divider" />

          <div className="settings-field">
            <div className="settings-row-copy">
              <span className="settings-row-icon" aria-hidden="true">
                <span className="currency-glyph">¤</span>
              </span>
              <div>
                <label className="settings-label" htmlFor="settings-currency">
                  {t('settings.currency')}
                </label>
                <p className="settings-meta">{t('settings.currencyMeta')}</p>
              </div>
            </div>
            <div className="select-wrap">
              <select
                id="settings-currency"
                className="select-input"
                value={settings.currency}
                onChange={(e) => onUpdateSettings({ currency: e.target.value })}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {t(c.labelKey)}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
            </div>
          </div>

          <div className="settings-divider" />

          <div className="settings-field">
            <div className="settings-row-copy">
              <span className="settings-row-icon" aria-hidden="true">
                <Globe size={17} strokeWidth={2} />
              </span>
              <div>
                <label className="settings-label" htmlFor="settings-language">
                  {t('settings.language')}
                </label>
                <p className="settings-meta">{t('settings.languageMeta')}</p>
              </div>
            </div>
            <div className="select-wrap">
              <select
                id="settings-language"
                className="select-input"
                value={settings.language}
                onChange={(e) => onUpdateSettings({ language: e.target.value as SettingsModel['language'] })}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
            </div>
          </div>
        </div>
        <p className="settings-saved">
          <span className="live-dot" aria-hidden="true" />
          {t('settings.saved')}
        </p>
      </section>

      <section className="settings-section" aria-labelledby="data-heading">
        <h2 id="data-heading" className="settings-heading">
          {t('settings.data')}
        </h2>
        <div className="settings-card settings-actions">
          <button type="button" className="settings-action" onClick={requestDemo}>
            <span className="settings-row-icon" aria-hidden="true">
              <Sparkles size={17} strokeWidth={2} />
            </span>
            <span className="settings-action-copy">
              <span className="settings-label">{t('settings.loadDemo')}</span>
              <span className="settings-meta">{t('settings.loadDemoMeta')}</span>
            </span>
          </button>
          <div className="settings-divider" />
          <button type="button" className="settings-action is-danger" onClick={requestClear}>
            <span className="settings-row-icon is-danger" aria-hidden="true">
              {settings.isDemo ? <RotateCcw size={17} strokeWidth={2} /> : <Trash2 size={17} strokeWidth={2} />}
            </span>
            <span className="settings-action-copy">
              <span className="settings-label">
                {settings.isDemo ? t('settings.clearDemo') : t('settings.clearAll')}
              </span>
              <span className="settings-meta">
                {settings.isDemo ? t('settings.clearDemoMeta') : t('settings.clearAllMeta')}
              </span>
            </span>
          </button>
        </div>
      </section>

      <section className="privacy-card" aria-label={t('settings.privacyAria')}>
        <span className="privacy-icon" aria-hidden="true">
          <ShieldCheck size={20} strokeWidth={2} />
        </span>
        <div>
          <h2 className="privacy-title">{t('settings.privacyTitle')}</h2>
          <p>{t('settings.privacyBody')}</p>
        </div>
      </section>

      <section className="care-note" aria-label={t('settings.careAria')}>
        <Heart size={15} strokeWidth={2} aria-hidden="true" />
        <p>{t('settings.careBody')}</p>
      </section>

      <footer className="settings-footer">
        <BrandMark size={32} />
        <div>
          <p className="settings-footer-name">ClearDays</p>
          <p className="settings-footer-meta">{t('settings.version')}</p>
        </div>
      </footer>

      <ConfirmSheet
        open={pending === 'demo'}
        onClose={() => setPending(null)}
        onConfirm={onLoadDemo}
        eyebrow={t('settings.sampleTitle')}
        title={t('settings.demoConfirmTitle')}
        description={
          <>
            <p>{t('settings.demoConfirmBody', { counters: counterCount })}</p>
            <p>{t('settings.demoConfirmNote')}</p>
          </>
        }
        confirmLabel={t('settings.demoConfirmCta')}
        cancelLabel={t('settings.keepData')}
        tone="primary"
        icon={<Sparkles size={22} strokeWidth={2} aria-hidden="true" />}
      />

      <ConfirmSheet
        open={pending === 'clear'}
        onClose={() => setPending(null)}
        onConfirm={onClearAll}
        title={t('settings.clearConfirmTitle')}
        description={
          <>
            <p>{t('settings.clearConfirmBody', { counters: counterCount })}</p>
            <p>{t('common.undoable')}</p>
          </>
        }
        confirmLabel={t('settings.clearConfirmCta')}
        cancelLabel={t('settings.keepData')}
        icon={<Trash2 size={22} strokeWidth={2} aria-hidden="true" />}
      />
    </main>
  );
}
