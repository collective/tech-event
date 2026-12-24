import { useMemo, type ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { Decorator } from '@storybook/react-vite';

/**
 * The root data of a story, as the Aurora app's root loader gives it: the
 * content at the current path, and whether the user is logged in.
 */
export interface RootParameters {
  content: Record<string, unknown>;
  isAuthenticated?: boolean;
}

/**
 * Renders its children under a data router whose root route has the root
 * data as hydration data. A loader would make the router build a request, which
 * needs no backend here: the data comes in as it does in the app's hydration.
 *
 * @param props - The root data, and the story.
 * @returns The router with the story in its root route.
 */
function RootRoute({
  root,
  children,
}: {
  root: RootParameters;
  children: ReactNode;
}) {
  const router = useMemo(
    () =>
      createMemoryRouter(
        [{ id: 'root', path: '/', element: children }],
        {
          initialEntries: ['/'],
          hydrationData: {
            loaderData: {
              root: {
                content: root.content,
                site: {},
                locale: 'en',
                isAuthenticated: root.isAuthenticated ?? false,
              },
            },
          },
        },
      ),
    [root, children],
  );
  return <RouterProvider router={router} />;
}

/**
 * Gives the story the root data of its `root` parameter, which the views and
 * the widgets read with `useRouteLoaderData('root')`.
 */
export const withRoot: Decorator = (Story, { parameters }) => {
  // Every story has a router: the components read the location of the page
  const root: RootParameters = (parameters.root as RootParameters | undefined) ?? {
    content: {},
  };
  return (
    <RootRoute root={root}>
      <Story />
    </RootRoute>
  );
};
