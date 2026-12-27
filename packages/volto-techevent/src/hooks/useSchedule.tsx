import { useEffect, useState } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { listSchedule } from '@plone-collective/volto-techevent/actions/schedule/schedule';
import type { DaySchedule } from '@plone-collective/techevent/types/schedule';

interface ScheduleState {
  items: DaySchedule[];
  loading: boolean;
  error: string | null;
}

interface UseScheduleResult extends ScheduleState {
  /** Whether the answer is there, so that nothing to show means none. */
  settled: boolean;
}

export function useSchedule(eventRoot: string): UseScheduleResult {
  const dispatch = useDispatch();
  const [askedFor, setAskedFor] = useState('');

  const { items, loading, error } = useSelector(
    (state: { schedule: ScheduleState }) => state.schedule,
    shallowEqual,
  );

  useEffect(() => {
    if (eventRoot) {
      dispatch(listSchedule(eventRoot));
    }
    setAskedFor(eventRoot);
  }, [dispatch, eventRoot]);

  const settled = !loading && askedFor === eventRoot;
  return { items, loading, error, settled };
}
