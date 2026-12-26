import type { RegistrationStatus } from '../types/registration';

/**
 * What the registration block shows:
 *
 * - `loading`: the status of the event isn't there yet;
 * - `error`: the status didn't load;
 * - `none`: the event has no registration;
 * - `registered`: the visitor has a registration, in any state;
 * - `expired`: the deadline passed;
 * - `closed`: registration isn't open;
 * - `noTickets`: the event has tickets, and none is available;
 * - `login`: only a logged-in user may register;
 * - `open`: the visitor may register.
 */
export type RegistrationBlockState =
  | 'loading'
  | 'error'
  | 'none'
  | 'registered'
  | 'expired'
  | 'closed'
  | 'noTickets'
  | 'login'
  | 'open';

interface RegistrationBlockInput {
  /** The answer of `@registration`; without it, the event takes none. */
  status: RegistrationStatus | null;
  isLoggedIn: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * The state of the registration block. A registration comes before everything
 * that keeps others from registering: its owner can always reach it.
 */
export function registrationBlockState({
  status,
  isLoggedIn,
  loading,
  error,
}: RegistrationBlockInput): RegistrationBlockState {
  if (loading && !status) return 'loading';
  if (!status) return error ? 'error' : 'none';
  if (status.registration) return 'registered';
  if (!status.open) return status.expired ? 'expired' : 'closed';
  if (status.requires_ticket && !status.tickets.length) return 'noTickets';
  if (!isLoggedIn && !status.allow_anonymous_registration) return 'login';
  return 'open';
}
