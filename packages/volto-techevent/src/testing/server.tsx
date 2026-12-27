/**
 * Render a component with reducers that work and a server that answers, for
 * the tests of what happens after a request. `renderInVolto` has a store that
 * never changes.
 */
import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import Wrapper from '@plone/volto/storybook';

interface ApiRequest {
  op: string;
  path: string;
  data?: Record<string, unknown>;
}

interface ServerOptions {
  /** The add-on's reducers, by the name of their part of the state. */
  reducers: Record<string, (state: any, action: any) => unknown>;
  /** The other parts of the state, which stay as they are. */
  state?: Record<string, unknown>;
  /** The answer to a request. A request that throws has failed. */
  answer: (request: ApiRequest) => unknown;
  location?: string;
}

/** Keep in step with Volto's `api` middleware, which gives these actions. */
export function renderWithServer(
  ui: React.ReactElement,
  { reducers, state: rest = {}, answer, location }: ServerOptions,
) {
  const listeners = new Set<() => void>();
  const requests: ApiRequest[] = [];
  const reduce = (state: Record<string, unknown>, action: { type: string }) =>
    Object.fromEntries(
      Object.entries(state).map(([name, part]) => [
        name,
        reducers[name] ? reducers[name](part, action) : part,
      ]),
    );
  let state = reduce(
    {
      ...rest,
      ...Object.fromEntries(Object.keys(reducers).map((k) => [k, undefined])),
    },
    { type: '@@init' },
  );
  const apply = (action: { type: string; [key: string]: unknown }) => {
    state = reduce(state, action);
    listeners.forEach((listener) => listener());
  };
  const store = {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch: (action: { type: string; request: ApiRequest }) => {
      const { type, request } = action;
      requests.push(request);
      apply({ type: `${type}_PENDING` });
      const promise = Promise.resolve().then(() => answer(request));
      promise.then(
        (result) => apply({ type: `${type}_SUCCESS`, result }),
        (error) => apply({ type: `${type}_FAIL`, error }),
      );
      return promise;
    },
  } as unknown as React.ComponentProps<typeof Provider>['store'];
  return {
    requests,
    ...render(
      <Wrapper anonymous location={location}>
        <Provider store={store}>{ui}</Provider>
      </Wrapper>,
    ),
  };
}
