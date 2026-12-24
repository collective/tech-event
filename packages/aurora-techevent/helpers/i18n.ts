import i18next from 'i18next';

/**
 * The translation of a message of the add-on. The message is its English
 * text, which the catalogs in `locales` translate, as the Volto add-on does
 * with its message ids. Without a translation, the English text shows.
 *
 * @param message - The English text of the message.
 * @param options - Interpolation values, when the message has any.
 * @returns The translated text in the language of the app.
 */
export function translate(
  message: string,
  options?: Record<string, unknown>,
): string {
  // Before the app initializes i18next, the lookup gives nothing: show the message.
  const text = String(i18next.t(message, { defaultValue: message, ...options }));
  return text || message;
}
