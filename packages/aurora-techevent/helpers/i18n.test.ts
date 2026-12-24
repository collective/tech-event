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
    expect(translate('A message nobody translated yet')).toBe(
      'A message nobody translated yet',
    );
    // Messages with separators stay whole: a key is not a path or a namespace.
    expect(
      translate(
        'Check your email: follow the link we sent to confirm your registration.',
      ),
    ).toBe(
      'Verifique seu e-mail: siga o link que enviamos para confirmar sua inscrição.',
    );
    expect(translate('Registration closes on {date}.')).toBe(
      'As inscrições terminam em {date}.',
    );
  });
});
