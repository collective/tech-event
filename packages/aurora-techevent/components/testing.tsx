import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';

/** Renders a component of a page as the app does: under a router. */
export function renderInRouter(ui: ReactElement) {
  return render(ui, { wrapper: MemoryRouter });
}

/** The color that a term sets, for its dot or its square. */
export function trackColor(text: string) {
  return screen
    .getByText(text)
    .style.getPropertyValue('--techevent-track-color');
}
