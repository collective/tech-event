/* The roles of the table are written out: on a narrow page its rows are
   cards, and a browser may forget what a table is with another `display` */
/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@plone/quanta';
import {
  REGISTRATION_STATES,
  matches,
  rowAfterAction,
  transitionsOf,
} from '@plone-collective/techevent/helpers/registration';
import type { DeskTransition } from '@plone-collective/techevent/helpers/registration';
import type {
  AttendeeItem,
  AttendeesListing,
  RegistrationState,
} from '@plone-collective/techevent/types/registration';
import { REGISTRATION_ROUTES } from '../../constants/registration';
import {
  RequestFailure,
  apiBase,
  requestJSON,
  siteUrlOf,
  toAppPath,
} from '../../helpers/api';
import { resourceUrl } from '../../helpers/registration';
import { translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';
import RegistrationDeadline from '../Registration/RegistrationDeadline';
import RegistrationNotice from '../Registration/RegistrationNotice';
import RegistrationStateLabel, {
  stateLabel,
} from '../Registration/RegistrationStateLabel';

const TRANSITION_LABELS: Record<DeskTransition['id'], string> = {
  confirm: 'Confirm',
  check_in: 'Check in',
  undo_check_in: 'Undo check-in',
  cancel: 'Cancel',
  revert: 'Revert',
};

/** What came of the last action. */
interface DeskResult {
  name: string;
  /** The new state, or nothing when the action failed. */
  state?: RegistrationState;
}

interface ManageRegistrationsProps {
  /** The app path of the Attendees container, such as `/event/attendees`. */
  container: string;
}

/** The desk when there is nothing to manage, and why. */
const Refused: React.FC<{ children: string }> = ({ children }) => (
  <div className="view-wrapper registration-page manage-registrations techevent">
    <div className="wrapper">
      <h1 className="registration-page-title">
        {translate('Manage registrations')}
      </h1>
      <RegistrationNotice kind="danger" role="alert">
        <p>{children}</p>
      </RegistrationNotice>
    </div>
  </div>
);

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
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<DeskResult | null>(null);
  const [data, setData] = useState<AttendeesListing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const rows = useRef<HTMLTableSectionElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  const acted = useRef<{ uid: string; index: number } | null>(null);

  // Each action adds one to the version, to load the list again with the
  // filter of that moment
  useEffect(() => {
    const controller = new AbortController();
    const query = reviewState
      ? `?review_state=${encodeURIComponent(reviewState)}`
      : '';
    const finish = (
      listing: AttendeesListing | null,
      failure: unknown = null,
    ) => {
      if (controller.signal.aborted) return;
      setData(listing);
      setErrorStatus(failure instanceof RequestFailure ? failure.status : null);
      setError(listing ? null : String(failure));
      setLoading(false);
    };
    setLoading(true);
    requestJSON<AttendeesListing>(
      'GET',
      `${resourceUrl(REGISTRATION_ROUTES.attendees, container)}${query}`,
      undefined,
      controller.signal,
    ).then(
      (listing) => finish(listing),
      (failure) => finish(null, failure),
    );
    return () => controller.abort();
  }, [container, reviewState, version]);

  const items = useMemo(
    () => (data?.items ?? []).filter((item) => matches(item, search)),
    [data, search],
  );

  // Once the list loaded again, go on from where the action was. Nothing
  // scrolls: who works through a queue keeps their place.
  useEffect(() => {
    const last = acted.current;
    if (!last || loading) return;
    acted.current = null;
    setBusy(false);
    const index = rowAfterAction(items, last.uid, last.index);
    const target =
      rows.current?.rows[index]?.querySelector<HTMLElement>('button') ??
      searchField.current ??
      retryButton.current;
    target?.focus({ preventScroll: true });
    // Only an answer ends an action, not a search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, error, loading]);

  const transition = async (
    item: AttendeeItem,
    { id, target }: DeskTransition,
  ) => {
    if (busy || loading) return;
    setBusy(true);
    setResult(null);
    const index = items.indexOf(item);
    try {
      await requestJSON(
        'POST',
        resourceUrl(REGISTRATION_ROUTES.transition, pathOf(item)),
        { transition: id },
      );
      setResult({ name: item.title, state: target });
    } catch {
      setResult({ name: item.title });
    }
    acted.current = { uid: item.UID, index };
    setVersion((current) => current + 1);
  };

  // The browser doesn't know the URL of the site, but the listing has the one
  // of the container
  const pathOf = (item: AttendeeItem) =>
    toAppPath(
      item['@id'] ?? '',
      apiBase() || siteUrlOf(data?.['@id'], `${container}/@attendees`),
    );

  const hasTickets = Boolean(data?.requires_ticket);
  const total = data
    ? REGISTRATION_STATES.reduce((sum, state) => sum + data.counts[state], 0)
    : 0;
  const title = translate('Manage registrations');

  if (errorStatus === 404) {
    return (
      <Refused>{translate('This event does not take registrations.')}</Refused>
    );
  }
  if (errorStatus === 401 || errorStatus === 403) {
    return (
      <Refused>
        {translate('You are not allowed to manage these registrations.')}
      </Refused>
    );
  }

  const filter = (
    state: RegistrationState | '',
    name: string,
    count: number,
  ) => (
    <button
      type="button"
      key={state}
      aria-pressed={reviewState === state}
      onClick={() => setReviewState(state)}
    >
      {name} {count}
    </button>
  );

  return (
    <div
      id="page-manage-registrations"
      className="view-wrapper registration-page manage-registrations techevent"
    >
      <div className="wrapper">
        <Link className="registration-back" href={container}>
          {translate('Back')}
        </Link>
        <h1 className="registration-page-title">{title}</h1>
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
          <>
            <RegistrationNotice
              kind="danger"
              role="alert"
              title={translate("The registrations didn't load")}
            >
              <p>{translate('Try again in a few minutes.')}</p>
            </RegistrationNotice>
            <div>
              <button
                type="button"
                ref={retryButton}
                className="registration-button"
                onClick={() => {
                  acted.current = { uid: '', index: -1 };
                  setVersion((current) => current + 1);
                }}
              >
                {translate('Try again')}
              </button>
            </div>
          </>
        )}
        {data && (
          <>
            <div className="registration-field attendees-search">
              <label htmlFor="attendees-search">
                {translate('Search by name, email or code')}
              </label>
              <input
                id="attendees-search"
                type="search"
                ref={searchField}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <TechEventIcon name="search" size={20} />
            </div>
            <div
              className="attendees-filter"
              role="group"
              aria-label={translate('Filter by status')}
            >
              {filter('', translate('All'), total)}
              {REGISTRATION_STATES.map((state) =>
                filter(state, stateLabel(state), data.counts[state]),
              )}
            </div>
          </>
        )}
        <div className="attendees-result" role="status">
          {result?.state && (
            <RegistrationNotice
              kind="success"
              title={`${result.name}: ${stateLabel(result.state)}`}
            />
          )}
        </div>
        {result && !result.state && (
          <RegistrationNotice
            kind="danger"
            role="alert"
            title={translate(
              'The registration of {name} did not change',
            ).replace('{name}', () => result.name)}
          >
            <p>{translate('Check its state, and try again.')}</p>
          </RegistrationNotice>
        )}
        {!loading && data && items.length === 0 && (
          <p className="registration-message">
            {translate('No registrations.')}
          </p>
        )}
        {items.length > 0 && (
          <div className="attendees-list">
            <table
              className="attendees-table"
              role="table"
              aria-label={translate('Attendees')}
            >
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">
                    {translate('Code')}
                  </th>
                  <th role="columnheader" scope="col">
                    {translate('Name')}
                  </th>
                  {hasTickets && (
                    <th role="columnheader" scope="col">
                      {translate('Ticket')}
                    </th>
                  )}
                  <th role="columnheader" scope="col">
                    {translate('Email')}
                  </th>
                  <th role="columnheader" scope="col">
                    {translate('Status')}
                  </th>
                  {data?.can_review && (
                    <th role="columnheader" scope="col">
                      {translate('Actions')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody role="rowgroup" ref={rows}>
                {items.map((item) => (
                  <tr role="row" key={item.UID}>
                    <td
                      role="cell"
                      className="attendees-code registration-code"
                    >
                      {item['@id'] ? (
                        <Link href={pathOf(item)}>{item.code}</Link>
                      ) : (
                        item.code
                      )}
                    </td>
                    <td role="cell" className="attendees-name">
                      {item.title}
                    </td>
                    {hasTickets && (
                      <td role="cell" className="attendees-ticket">
                        {item.ticket?.title}
                      </td>
                    )}
                    <td role="cell" className="attendees-email">
                      {item.email}
                    </td>
                    <td role="cell" className="attendees-state">
                      <RegistrationStateLabel state={item.state} />
                    </td>
                    {data?.can_review && (
                      <td role="cell" className="attendees-actions">
                        <div className="registration-actions">
                          {transitionsOf(item.state).map((action) => {
                            const label = translate(
                              TRANSITION_LABELS[action.id],
                            );
                            return (
                              <button
                                type="button"
                                key={action.id}
                                className={`registration-button${
                                  action.primary ? ' is-primary' : ''
                                }`}
                                aria-label={`${label} ${item.title}`}
                                aria-disabled={busy || loading || undefined}
                                onClick={() => transition(item, action)}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageRegistrations;
