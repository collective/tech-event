import i18next from 'i18next';

/**
 * The language of the interface, for the dates and the times.
 *
 * @returns The language code, such as `pt-br`. English before the app sets one.
 */
export function currentLanguage(): string {
  return i18next.language || 'en';
}

/**
 * The translation of a message of the add-on. The message is its English
 * text, which the catalogs in `locales` translate, as the Volto add-on does
 * with its message ids. Without a translation, the English text shows.
 *
 * The message is the key itself, so its separators (`.` and `:`, as in
 * "Registration closes on {date}." or "Check your email: ...") don't split it
 * into a path or a namespace: the catalogs keep each message as one flat key.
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
  const text = String(
    i18next.t(message, {
      defaultValue: message,
      keySeparator: false,
      nsSeparator: false,
      ...options,
    }),
  );
  return text || message;
}
