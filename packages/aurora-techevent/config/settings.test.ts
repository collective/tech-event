import type { ConfigType } from '@plone/registry';
import { describe, expect, it } from 'vitest';
import { CONTENT_ICON_KEYS } from '@plone-collective/techevent/helpers/icons';
import installSettings from './settings';

describe('installSettings', () => {
  it('gives every content type of the add-on its icon, and keeps the app icons', () => {
    const existing = { Document: 'doc-icon' };
    const config = installSettings({
      settings: { supportedLanguages: ['en'], contentIcons: existing },
    } as unknown as ConfigType);
    const icons = config.settings.contentIcons as Record<string, unknown>;
    expect(icons.Document).toBe('doc-icon');
    for (const type of Object.keys(CONTENT_ICON_KEYS)) {
      expect(icons[type], type).toBeTruthy();
    }
  });

  it('adds pt-BR to the supported languages once', () => {
    const config = installSettings({
      settings: { supportedLanguages: ['en', 'pt-BR'], contentIcons: {} },
    } as unknown as ConfigType);
    expect(config.settings.supportedLanguages).toEqual(['en', 'pt-BR']);
  });
});
