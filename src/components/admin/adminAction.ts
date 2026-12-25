import { auth } from '../../lib/firebase';

export async function runAdminWrite(
  action: () => Promise<void>,
  notify: (msg: string) => void,
  successMessage?: string,
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Please click "Connect Google Account" at the top of the dashboard to save changes.');
    return false;
  }

  try {
    await action();
    if (successMessage) {
      notify(successMessage);
    }
    return true;
  } catch (err) {
    const raw = err instanceof Error ? err.message : '';
    if (raw.includes('Missing or insufficient permissions')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('Permission denied. Sign in with an authorized Google admin account to save changes.');
    } else {
      notify('Could not save changes right now. Please try again.');
    }
    return false;
  }
}
