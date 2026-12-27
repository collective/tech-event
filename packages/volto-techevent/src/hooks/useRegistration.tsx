import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import {
  cancelRegistration,
  getRegistration,
  postRegistration,
} from '@plone-collective/volto-techevent/actions/registration/registration';
import type { RegistrationReducerState } from '@plone-collective/volto-techevent/reducers/registration/registration';
import type { RegistrationData } from '@plone-collective/techevent/types/registration';

interface UseRegistrationResult
  extends Omit<RegistrationReducerState, 'verify'> {
  /** Whether the answer is there, so that no status means no registration. */
  settled: boolean;
  register: (data: Partial<RegistrationData>) => void;
  cancel: () => void;
  /** Asks for the status again, as after an error. */
  reload: () => void;
}

/**
 * The registration status of an event and the current user's registration,
 * with the actions to register, to cancel and to load the status again.
 * @param eventRoot - Path to the event root object.
 * @param isLoggedIn - Reload the status when the user logs in or out.
 */
export function useRegistration(
  eventRoot: string,
  isLoggedIn = false,
): UseRegistrationResult {
  const dispatch = useDispatch();
  const [askedFor, setAskedFor] = useState('');
  const { status, loading, error, submitting, submitError } = useSelector(
    (state: { registration: RegistrationReducerState }) => state.registration,
    shallowEqual,
  );

  const reload = useCallback(() => {
    if (eventRoot) {
      dispatch(getRegistration(eventRoot));
    }
  }, [dispatch, eventRoot]);

  useEffect(() => {
    reload();
    setAskedFor(eventRoot);
  }, [reload, eventRoot, isLoggedIn]);

  const register = useCallback(
    (data: Partial<RegistrationData>) => {
      dispatch(postRegistration(eventRoot, data));
    },
    [dispatch, eventRoot],
  );

  const cancel = useCallback(() => {
    dispatch(cancelRegistration(eventRoot));
  }, [dispatch, eventRoot]);

  return {
    status,
    loading,
    error,
    submitting,
    submitError,
    settled: !loading && askedFor === eventRoot,
    register,
    cancel,
    reload,
  };
}
