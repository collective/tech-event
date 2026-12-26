/* The roles of the table are written out: on a narrow page its rows are
   cards, and a browser may forget what a table is with another `display` */
/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import Toolbar from '@plone/volto/components/manage/Toolbar/Toolbar';
import { useClient } from '@plone/volto/hooks/client/useClient';
import backSVG from '@plone/volto/icons/back.svg';
import NotFound from '@plone/volto/components/theme/NotFound/NotFound';
import Unauthorized from '@plone/volto/components/theme/Unauthorized/Unauthorized';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { transitionWorkflow } from '@plone/volto/actions/workflow/workflow';
import { listAttendees } from '@plone-collective/volto-techevent/actions/registration/registration';
import {
  MANAGE_ROUTE,
  contextFromPath,
} from '@plone-collective/volto-techevent/helpers/registration';
import messages from '@plone-collective/volto-techevent/components/Registration/messages';
import RegistrationDeadline from '@plone-collective/volto-techevent/components/Registration/RegistrationDeadline';
import RegistrationNotice from '@plone-collective/volto-techevent/components/Registration/RegistrationNotice';
import RegistrationStateLabel, {
  stateName,
} from '@plone-collective/volto-techevent/components/Registration/RegistrationStateLabel';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import {
  REGISTRATION_STATES,
  matches,
  rowAfterAction,
  transitionsOf,
} from '@plone-collective/techevent/helpers/registration';
import type { DeskTransition } from '@plone-collective/techevent/helpers/registration';
import type { AttendeesReducerState } from '@plone-collective/volto-techevent/reducers/attendees/attendees';
import type {
  AttendeeItem,
  RegistrationState,
} from '@plone-collective/techevent/types/registration';

const TRANSITION_LABELS: Record<DeskTransition['id'], keyof typeof messages> = {
  confirm: 'confirm',
  check_in: 'checkIn',
  undo_check_in: 'undoCheckIn',
  cancel: 'cancel',
  revert: 'revert',
};

/** What came of the last action. */
interface DeskResult {
  name: string;
  /** The new state, or nothing when the action failed. */
  state?: RegistrationState;
}

/**
 * The toolbar of the desk, as Volto shows it on its own routes: only a
 * button back to the Attendees container. It renders into the `#toolbar`
 * node of the page, when there is one.
 * @param container - The path of the Attendees container.
 */
const DeskToolbar: React.FC<{ container: string }> = ({ container }) => {
  const intl = useIntl();
  const { pathname } = useLocation();
  const node = document.getElementById('toolbar');
  if (!node) return null;
  const back = intl.formatMessage(messages.back);
  return createPortal(
    <Toolbar
      pathname={pathname}
      hideDefaultViewButtons
      inner={
        <Link to={container} className="item" aria-label={back}>
          <Icon
            name={backSVG}
            className="contents circled"
            size="30px"
            title={back}
          />
        </Link>
      }
    />,
    node,
  );
};

/**
 * The registration desk, at `manage-registrations` below an Attendees
 * container: its registrations, for its organizers. Anywhere else, the
 * page is not found.
 */
const ManageRegistrations: React.FC = () => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const location = useLocation();
  const container = contextFromPath(location.pathname, MANAGE_ROUTE);
  const isClient = useClient();
  const [reviewState, setReviewState] = useState<RegistrationState | ''>('');
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<DeskResult | null>(null);
  const rows = useRef<HTMLTableSectionElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  const acted = useRef<{ uid: string; index: number } | null>(null);
  const { data, loading, error, errorStatus } = useSelector(
    (state: { attendees: AttendeesReducerState }) => state.attendees,
  );

  // Each action adds one to the version, to load the list again with the
  // filter of that moment
  useEffect(() => {
    dispatch(listAttendees(container, reviewState || undefined));
  }, [dispatch, container, reviewState, version]);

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
      await dispatch(
        transitionWorkflow(`${item['@id']}/@workflow/${id}`) as any,
      );
      setResult({ name: item.title, state: target });
    } catch {
      setResult({ name: item.title });
    }
    acted.current = { uid: item.UID, index };
    setVersion((current) => current + 1);
  };

  const hasTickets = Boolean(data?.requires_ticket);
  const total = data
    ? REGISTRATION_STATES.reduce((sum, state) => sum + data.counts[state], 0)
    : 0;
  const title = intl.formatMessage(messages.manageRegistrations);

  // Only an Attendees container has the @attendees endpoint
  if (errorStatus === 404) return <NotFound />;
  if (errorStatus === 401 || errorStatus === 403) return <Unauthorized />;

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
    <PageContainer
      id="page-manage-registrations"
      className="view-wrapper registration-page manage-registrations techevent"
    >
      <Helmet title={title} />
      {isClient && <DeskToolbar container={container} />}
      <div className="wrapper">
        <h1 className="documentFirstHeading registration-page-title">
          {title}
        </h1>
        {data && (
          <p className="registration-message">
            {intl.formatMessage(
              data.open
                ? messages.registrationOpen
                : data.expired
                  ? messages.deadlinePassed
                  : messages.notOpen,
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
              title={intl.formatMessage(messages.listFailed)}
            >
              <p>{intl.formatMessage(messages.loadFailedHelp)}</p>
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
                {intl.formatMessage(messages.tryAgain)}
              </button>
            </div>
          </>
        )}
        {data && (
          <>
            <div className="registration-field attendees-search">
              <label htmlFor="attendees-search">
                {intl.formatMessage(messages.search)}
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
              aria-label={intl.formatMessage(messages.filterByStatus)}
            >
              {filter('', intl.formatMessage(messages.all), total)}
              {REGISTRATION_STATES.map((state) =>
                filter(state, stateName(intl, state), data.counts[state]),
              )}
            </div>
          </>
        )}
        <div className="attendees-result" role="status">
          {result?.state && (
            <RegistrationNotice
              kind="success"
              title={`${result.name}: ${stateName(intl, result.state)}`}
            />
          )}
        </div>
        {result && !result.state && (
          <RegistrationNotice
            kind="danger"
            role="alert"
            title={intl.formatMessage(messages.actionFailed, {
              name: result.name,
            })}
          >
            <p>{intl.formatMessage(messages.actionFailedHelp)}</p>
          </RegistrationNotice>
        )}
        {!loading && data && items.length === 0 && (
          <p className="registration-message">
            {intl.formatMessage(messages.noAttendees)}
          </p>
        )}
        {items.length > 0 && (
          <div className="attendees-list">
            <table
              className="attendees-table"
              role="table"
              aria-label={intl.formatMessage(messages.attendees)}
            >
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">
                    {intl.formatMessage(messages.code)}
                  </th>
                  <th role="columnheader" scope="col">
                    {intl.formatMessage(messages.name)}
                  </th>
                  {hasTickets && (
                    <th role="columnheader" scope="col">
                      {intl.formatMessage(messages.ticket)}
                    </th>
                  )}
                  <th role="columnheader" scope="col">
                    {intl.formatMessage(messages.email)}
                  </th>
                  <th role="columnheader" scope="col">
                    {intl.formatMessage(messages.status)}
                  </th>
                  {data?.can_review && (
                    <th role="columnheader" scope="col">
                      {intl.formatMessage(messages.actions)}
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
                        <UniversalLink href={item['@id']}>
                          {item.code}
                        </UniversalLink>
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
                            const label = intl.formatMessage(
                              messages[TRANSITION_LABELS[action.id]],
                            );
                            return (
                              <button
                                type="button"
                                key={action.id}
                                className={cx('registration-button', {
                                  'is-primary': action.primary,
                                })}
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
    </PageContainer>
  );
};

export default ManageRegistrations;
