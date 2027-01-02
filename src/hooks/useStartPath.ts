/** Where "Get started" leads: the signup preview for signed-out visitors, otherwise straight into the app. */
import { useAuth } from '../cloud/AuthGate';

export function useStartPath(appPath = '/app'): string {
  return useAuth().status === 'out' ? '/signup' : appPath;
}
