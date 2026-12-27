import { useMemo, type ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

interface PageRouterProps {
  children?: ReactNode;
  /** The content of the page, which the root route of the app has. */
  content?: Record<string, unknown>;
  path?: string;
}

/**
 * Renders a test's component on a page of the app: under a data router whose
 * root route has the content of the page.
 */
export function PageRouter({
  children,
  content = {},
  path = '/',
}: PageRouterProps) {
  const router = useMemo(
    () =>
      createMemoryRouter([{ id: 'root', path: '*', element: children }], {
        initialEntries: [path],
        // A loader would make a Request that jsdom's AbortSignal doesn't fit
        hydrationData: { loaderData: { root: { content } } },
      }),
    [children, content, path],
  );
  return <RouterProvider router={router} />;
}
