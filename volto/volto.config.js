// The add-on works on plain Volto and with Volto Light Theme. This project
// develops it with the light theme; `PLAIN_VOLTO=1` leaves the theme out.
const lightTheme = '@kitconcept/volto-light-theme';
const plain = process.env.PLAIN_VOLTO === '1';

module.exports = {
  addons: [...(plain ? [] : [lightTheme]), '@plone-collective/volto-techevent'],
  ...(plain ? {} : { theme: lightTheme }),
};
