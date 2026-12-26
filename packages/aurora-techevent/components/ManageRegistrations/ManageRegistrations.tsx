import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Cell,
  Column,
  Container,
  Heading,
  Link,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextField,
} from '@plone/quanta';
import type {
  AttendeeItem,
  AttendeesListing,
  RegistrationState,
} from '@plone-collective/techevent/types/registration';
import { REGISTRATION_ROUTES } from '../../constants/registration';
import { RequestFailure, requestJSON, toAppPath } from '../../helpers/api';
import { resourceUrl } from '../../helpers/registration';
import { translate } from '../../helpers/i18n';
import RegistrationDeadline from '../Registration/RegistrationDeadline';
import RegistrationStateLabel from '../Registration/RegistrationStateLabel';

const STATES: RegistrationState[] = [
  'pending',
  'registered',
  'attended',
  'cancelled',
];

/** A workflow transition the desk offers: its id, and its button text. */
export interface DeskTransition {
  id: string;
  label: () => string;
}

/** The workflow transitions the desk offers, per state, as the Volto add-on has them. */
export const TRANSITIONS: Record<RegistrationState, DeskTransition[]> = {
  pending: [
    { id: 'confirm', label: () => translate('Confirm') },
    { id: 'cancel', label: () => translate('Cancel') },
  ],
  registered: [
    { id: 'check_in', label: () => translate('Check in') },
    { id: 'cancel', label: () => translate('Cancel') },
  ],
  attended: [{ id: 'undo_check_in', label: () => translate('Undo check-in') }],
  cancelled: [{ id: 'revert', label: () => translate('Revert') }],
};

/**
 * Whether an attendee matches a search: by name, email or code.
 *
 * @param item - The attendee.
 * @param search - The search text.
 * @returns True when the text is empty, or part of the name, email or code.
 */
export function matches(item: AttendeeItem, search: string): boolean {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  return [item.title, item.email, item.code].some((value) =>
    (value ?? '').toLowerCase().includes(text),
  );
}

interface ManageRegistrationsProps {
  /** The app path of the Attendees container, such as `/event/attendees`. */
  container: string;
}

/**
 * The registration desk of the organizers, for an Attendees container: its
 * registrations, filtered by state and by search, with the transitions of
 * each one. The data and the transitions go through the resource routes.
 *
 * @param props - The app path of the Attendees container.
 * @returns The desk.
 */
export const ManageRegistrations: React.FC<ManageRegistrationsProps> = ({
  container,
}) => {
  const [reviewState, setReviewState] = useState<RegistrationState | ''>('');
  const [search, setSearch] = useState('');
  const [data, setData] = useState<AttendeesListing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      const query = reviewState
        ? `?review_state=${encodeURIComponent(reviewState)}`
        : '';
      setLoading(true);
      try {
        const listing = await requestJSON<AttendeesListing>(
          'GET',
          `${resourceUrl(REGISTRATION_ROUTES.attendees, container)}${query}`,
          undefined,
          signal,
        );
        if (signal?.aborted) return;
        setData(listing);
        setError(null);
        setErrorStatus(null);
      } catch (failure) {
        if (signal?.aborted) return;
        setData(null);
        setErrorStatus(
          failure instanceof RequestFailure ? failure.status : null,
        );
        setError(failure instanceof Error ? failure.message : String(failure));
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [container, reviewState],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const transition = async (item: AttendeeItem, transitionId: string) => {
    setLoading(true);
    try {
      await requestJSON(
        'POST',
        resourceUrl(
          REGISTRATION_ROUTES.transition,
          toAppPath(item['@id'] ?? ''),
        ),
        { transition: transitionId },
      );
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    }
    await load();
  };

  const items = useMemo(
    () => (data?.items ?? []).filter((item) => matches(item, search)),
    [data, search],
  );
  const hasTickets = Boolean(data?.requires_ticket);
  const total = data
    ? STATES.reduce((sum, state) => sum + data.counts[state], 0)
    : 0;
  const title = translate('Manage registrations');

  if (errorStatus === 404) {
    return (
      <Container className="manage-registrations techevent">
        <Heading level={1}>{title}</Heading>
        <p role="alert">
          {translate('This event does not take registrations.')}
        </p>
      </Container>
    );
  }
  if (errorStatus === 401 || errorStatus === 403) {
    return (
      <Container className="manage-registrations techevent">
        <Heading level={1}>{title}</Heading>
        <p role="alert">
          {translate('You are not allowed to manage these registrations.')}
        </p>
      </Container>
    );
  }

  const filterButton = (
    key: string,
    label: React.ReactNode,
    state: RegistrationState | '',
    count: number,
  ) => (
    <Button
      key={key}
      variant={reviewState === state ? 'primary' : 'neutral'}
      aria-pressed={reviewState === state}
      onPress={() => setReviewState(state)}
    >
      {label} ({count})
    </Button>
  );

  return (
    <Container className="view-wrapper manage-registrations techevent">
      <Link href={container}>{translate('Back')}</Link>
      <Heading level={1}>{title}</Heading>
      {data && (
        <p className="registration-message">
          {translate(
            data.open
              ? 'Registration is open.'
              : data.expired
                ? 'The registration deadline has passed.'
                : 'Registration is not open.',
          )}
        </p>
      )}
      {data && !data.expired && (
        <RegistrationDeadline closesAt={data.closes_at} />
      )}
      {error && (
        <p role="alert" className="registration-error">
          {error}
        </p>
      )}
      {data && (
        <div
          className="attendees-filter"
          role="group"
          aria-label={translate('Attendees')}
        >
          {filterButton('all', translate('All'), '', total)}
          {STATES.map((state) =>
            filterButton(
              state,
              <RegistrationStateLabel state={state} />,
              state,
              data.counts[state],
            ),
          )}
        </div>
      )}
      {data && (
        <TextField
          className="attendees-search"
          type="search"
          label={translate('Search by name, email or code')}
          value={search}
          onChange={setSearch}
        />
      )}
      {!loading && data && items.length === 0 && (
        <p>{translate('No registrations.')}</p>
      )}
      {items.length > 0 && (
        <Table aria-label={translate('Attendees')} className="attendees-table">
          <TableHeader>
            <Column isRowHeader>{translate('Code')}</Column>
            <Column>{translate('Name')}</Column>
            {hasTickets && <Column>{translate('Ticket')}</Column>}
            <Column>{translate('Email')}</Column>
            <Column>{translate('Status')}</Column>
            {data?.can_review && <Column>{translate('Actions')}</Column>}
          </TableHeader>
          <TableBody items={items}>
            {(item: AttendeeItem) => (
              <Row id={item.UID}>
                <Cell className="registration-code">
                  {item['@id'] ? (
                    <Link href={toAppPath(item['@id'])}>{item.code}</Link>
                  ) : (
                    item.code
                  )}
                </Cell>
                <Cell>{item.title}</Cell>
                {hasTickets && <Cell>{item.ticket?.title ?? ''}</Cell>}
                <Cell>{item.email}</Cell>
                <Cell>
                  <RegistrationStateLabel state={item.state} />
                </Cell>
                {data?.can_review && (
                  <Cell>
                    {TRANSITIONS[item.state].map(({ id, label }) => (
                      <Button
                        key={id}
                        variant={id === 'check_in' ? 'primary' : 'neutral'}
                        isDisabled={loading}
                        aria-label={`${label()} ${item.title}`}
                        onPress={() => transition(item, id)}
                      >
                        {label()}
                      </Button>
                    ))}
                  </Cell>
                )}
              </Row>
            )}
          </TableBody>
        </Table>
      )}
    </Container>
  );
};

export default ManageRegistrations;
