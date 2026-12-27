import { useEffect, useState } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { listSponsors } from '@plone-collective/volto-techevent/actions/sponsors/sponsors';
import type {
  SponsorBenefit,
  SponsorLevel,
} from '@plone-collective/techevent/types/sponsors';

interface SponsorsState {
  benefits: SponsorBenefit[];
  levels: SponsorLevel[];
  loading: boolean;
  error: string | null;
}

interface UseSponsorsResult extends SponsorsState {
  /** Whether the answer is there, so that nothing to show means none. */
  settled: boolean;
}

export function useSponsors(eventRoot: string): UseSponsorsResult {
  const dispatch = useDispatch();
  const [askedFor, setAskedFor] = useState('');

  const { benefits, levels, loading, error } = useSelector(
    (state: { sponsors: SponsorsState }) => state.sponsors,
    shallowEqual,
  );

  useEffect(() => {
    if (eventRoot) {
      dispatch(listSponsors(eventRoot));
    }
    setAskedFor(eventRoot);
  }, [dispatch, eventRoot]);

  const settled = !loading && askedFor === eventRoot;
  return { benefits, levels, loading, error, settled };
}
