import { useLocation } from 'react-router';
import RegistrationVerify from '../components/Registration/RegistrationVerify';
import { VERIFY_ROUTE, contextFromPath } from '../helpers/registration';

/**
 * The page of the emailed link, at `registration/verify` below an event root.
 * The token is the `token` of the query string; the event root is the path
 * before the page.
 *
 * @returns The verification page.
 */
export default function RegistrationVerifyPage() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token') ?? '';
  const eventRoot = contextFromPath(location.pathname, VERIFY_ROUTE);
  return <RegistrationVerify token={token} eventRoot={eventRoot} />;
}
