import i18next from 'i18next';
import { describe, expect, it } from 'vitest';
import { translate } from './i18n';
import catalog from '../locales/pt-BR/common.json';

describe('translate', () => {
  it('shows the English message before the app initializes i18next', () => {
    expect(translate('Packages & Sponsors')).toBe('Packages & Sponsors');
  });

  it('translates a message with the catalog of its language', async () => {
    await i18next.init({
      lng: 'pt-BR',
      fallbackLng: 'en',
      resources: { 'pt-BR': { common: catalog } },
      ns: 'common',
      defaultNS: 'common',
    });
    expect(translate('Packages & Sponsors')).toBe('Cotas e Apoiadores');
    // A message without a translation shows in English, as in Volto.
    expect(translate('Loading the schedule')).toBe('Loading the schedule');
  });
});
