import { useCallback, useEffect, useState } from 'react';
import type {
  Registration,
  RegistrationData,
  RegistrationStatus,
} from '@plone-collective/techevent/types/registration';
import { REGISTRATION_ROUTES } from '../constants/registration';
import { RequestFailure, requestJSON } from '../helpers/api';
import { resourceUrl } from '../helpers/registration';

export interface RegistrationState {
  /** The status of the event, or null when it has no registration. */
  status: RegistrationStatus | null;
  loading: boolean;
  error: string | null;
  /** Whether the answer is there, so that no status means no registration. */
  settled: boolean;
  submitting: boolean;
  submitError: string | null;
  register: (data: Partial<RegistrationData>) => Promise<void>;
  cancel: () => Promise<void>;
  /** Asks for the status again, as after an error. */
  reload: () => void;
}

/**
 * The registration status of an event, and the current user's registration,
 * with the actions to register, to cancel and to load it again. Reads and writes go through
 * the resource routes, so the user's token stays on the server.
 *
 * @param eventRoot - The app path of the event root. Nothing is loaded without it.
 * @param isLoggedIn - Reloads the status when the user logs in or out.
 * @param isRootKnown - Whether an empty path means that there is no event.
 * @returns The status, the loading and error state, and the actions.
 */
export function useRegistration(
  eventRoot: string,
  isLoggedIn = false,
  isRootKnown = true,
): RegistrationState {
  const [status, setStatus] = useState<RegistrationStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [askedFor, setAskedFor] = useState('');

  const load = useCallback(
    async (signal?: AbortSignal) => {
      const url = resourceUrl(REGISTRATION_ROUTES.registration, eventRoot);
      try {
        const data = await requestJSON<RegistrationStatus>(
          'GET',
          url,
          undefined,
          signal,
        );
        setStatus(data);
        setError(null);
      } catch (failure) {
        if (signal?.aborted) return;
        // An event without an Attendees container has no registration
        if (failure instanceof RequestFailure && failure.status === 404) {
          setStatus(null);
          setError(null);
          return;
        }
        // After an action, the status of before still holds what the visitor
        // needs, such as the code of the registration
        if (signal) setStatus(null);
        setError(failure instanceof Error ? failure.message : String(failure));
      }
    },
    [eventRoot],
  );

  useEffect(() => {
    if (!eventRoot) {
      setStatus(null);
      setAskedFor('');
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setAskedFor(eventRoot);
    setError(null);
    load(controller.signal).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [eventRoot, isLoggedIn, load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  const run = useCallback(
    async (route: string, body?: unknown): Promise<Registration | null> => {
      setSubmitting(true);
      setSubmitError(null);
      try {
        const response = await requestJSON<Registration | null>(
          'POST',
          resourceUrl(route, eventRoot),
          body ?? {},
        );
        await load();
        return response ?? null;
      } catch (failure) {
        setSubmitError(
          failure instanceof Error ? failure.message : String(failure),
        );
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [eventRoot, load],
  );

  // An anonymous visitor has no registration to read back, so the registration
  // the POST returns is kept on the status: its code is what the visitor needs.
  const register = useCallback(
    async (data: Partial<RegistrationData>) => {
      const created = await run(REGISTRATION_ROUTES.registration, data);
      if (created) {
        setStatus((current) =>
          current ? { ...current, registration: created } : current,
        );
      }
    },
    [run],
  );

  const cancel = useCallback(async () => {
    await run(REGISTRATION_ROUTES.cancel);
  }, [run]);

  return {
    status,
    loading,
    error,
    settled: eventRoot ? !loading && askedFor === eventRoot : isRootKnown,
    submitting,
    submitError,
    register,
    cancel,
    reload,
  };
}
