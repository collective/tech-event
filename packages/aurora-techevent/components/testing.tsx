import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';

/** Renders a component of a page as the app does: under a router. */
export function renderInRouter(ui: ReactElement) {
  return render(ui, { wrapper: MemoryRouter });
}
