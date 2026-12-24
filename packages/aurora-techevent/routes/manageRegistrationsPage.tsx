import { useLocation } from 'react-router';
import ManageRegistrations from '../components/ManageRegistrations/ManageRegistrations';
import { MANAGE_ROUTE, contextFromPath } from '../helpers/registration';

/**
 * The registration desk, at `manage-registrations` below an Attendees
 * container: the container is the path before the page.
 *
 * @returns The desk.
 */
export default function ManageRegistrationsPage() {
  const location = useLocation();
  const container = contextFromPath(location.pathname, MANAGE_ROUTE);
  return <ManageRegistrations container={container} />;
}
