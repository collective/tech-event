import type {
  AttendeeItem,
  RegistrationData,
  RegistrationState,
} from '../types/registration';

/** The states of a registration, in the order that the desk lists them. */
export const REGISTRATION_STATES: RegistrationState[] = [
  'pending',
  'registered',
  'attended',
  'cancelled',
];

const STATE_ICONS: Record<RegistrationState, string> = {
  pending: 'clock',
  registered: 'check',
  attended: 'star',
  cancelled: 'cross',
};

/** The key of the icon of a state. A state that a project added has none. */
export function stateIcon(state: string): string {
  return Object.hasOwn(STATE_ICONS, state)
    ? STATE_ICONS[state as RegistrationState]
    : '';
}

/** Whether a registration in this state can still be cancelled by its owner. */
export function isCancellable(state: string): boolean {
  return state === 'pending' || state === 'registered';
}

/** A field of the registration form. */
export type RegistrationField = 'first_name' | 'last_name' | 'email' | 'ticket';

/** An address has a name, an `@`, and a domain with a dot. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The fields to correct before the form is sent, in the order of the form.
 *
 * @param data - The values, as the visitor typed them.
 * @param mustChoose - Whether the visitor chooses one of several tickets.
 */
export function invalidFields(
  data: RegistrationData,
  mustChoose: boolean,
): RegistrationField[] {
  const fields: RegistrationField[] = [];
  if (!data.first_name.trim()) fields.push('first_name');
  if (!data.last_name.trim()) fields.push('last_name');
  if (!EMAIL.test(data.email.trim())) fields.push('email');
  if (mustChoose && !data.ticket) fields.push('ticket');
  return fields;
}

/** A workflow transition, as a button of the registration desk. */
export interface DeskTransition {
  id: 'confirm' | 'check_in' | 'undo_check_in' | 'cancel' | 'revert';
  /** The state that the registration has after it. */
  target: RegistrationState;
  /** The main action of the desk; the others are quieter. */
  primary?: boolean;
}

/** The workflow transitions that the desk offers, per state. */
export const TRANSITIONS: Record<RegistrationState, DeskTransition[]> = {
  pending: [
    { id: 'confirm', target: 'registered' },
    { id: 'cancel', target: 'cancelled' },
  ],
  registered: [
    { id: 'check_in', target: 'attended', primary: true },
    { id: 'cancel', target: 'cancelled' },
  ],
  attended: [{ id: 'undo_check_in', target: 'registered' }],
  cancelled: [{ id: 'revert', target: 'pending' }],
};

/** The transitions of a state, none for a state that a project added. */
export function transitionsOf(state: string): DeskTransition[] {
  return Object.hasOwn(TRANSITIONS, state)
    ? TRANSITIONS[state as RegistrationState]
    : [];
}

/** Whether an attendee matches a search: by name, email or code. */
export function matches(item: AttendeeItem, search: string): boolean {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  return [item.title, item.email, item.code].some((value) =>
    (value ?? '').toLowerCase().includes(text),
  );
}

/**
 * The row that takes the focus after an action: the one of the same person, or
 * the one that took its place when that person left the list, as with a filter.
 *
 * @param items - The registrations that the desk shows now.
 * @param uid - The registration of the action.
 * @param index - Its position before the action.
 * @returns The position of the row, or -1 in an empty list.
 */
export function rowAfterAction(
  items: Pick<AttendeeItem, 'UID'>[],
  uid: string,
  index: number,
): number {
  const same = items.findIndex((item) => item.UID === uid);
  return same >= 0 ? same : Math.min(index, items.length - 1);
}
