import type { Decorator } from '@storybook/react-vite';

/**
 * The answer of the backend, or of a resource route of the app, to a request
 * that a story makes: its HTTP status, and its JSON body.
 */
export interface Answer {
  status?: number;
  body: unknown;
}

/**
 * The answers of the current story, by the path of the request: a key matches
 * a request whose path is it or ends with it, as `/@sponsors` matches the
 * `@sponsors` of an event, and `/@techevent-attendees/event/attendees` the
 * listing of the Attendees container. The longest key wins.
 */
let answers: Record<string, Answer> = {};

/**
 * The answer that a request gets, from the answers of the story.
 *
 * @param pathname - The path of the request.
 * @returns The answer, or undefined when the story has none for it.
 */
export function answerFor(pathname: string): Answer | undefined {
  const key = Object.keys(answers)
    .sort((a, b) => b.length - a.length)
    .find((path) => pathname === path || pathname.endsWith(path));
  return key === undefined ? undefined : answers[key];
}

const realFetch = window.fetch.bind(window);

/*
 * The stories have no backend: the requests of the add-on's blocks, views and
 * forms are answered from the `api` parameter of the story. The other
 * requests, the Storybook's own among them, go out as they are.
 */
window.fetch = async (input, init) => {
  const url = new URL(
    typeof input === 'string' || input instanceof URL ? input : input.url,
    window.location.href,
  );
  const answer = answerFor(url.pathname);
  if (answer === undefined) {
    return realFetch(input, init);
  }
  return new Response(JSON.stringify(answer.body), {
    status: answer.status ?? 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

/**
 * Makes the answers of the story the ones that `fetch` gives.
 *
 * The `api` parameter of a story maps paths to answers. Storybook runs the
 * decorator before the story's effects, which send the requests.
 */
export const withApi: Decorator = (Story, { parameters }) => {
  answers = (parameters.api as Record<string, Answer> | undefined) ?? {};
  return <Story />;
};
