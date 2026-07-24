'use server';

import { UserRepository } from '../repositories';
import { hashPassword, setSessionCookie, removeSessionCookie } from '../auth';
import { redirect } from 'next/navigation';

export interface ActionResponse<T = any> {
  success: boolean;
  error?: string;
  data?: T;
}

export async function loginAction(
  prevState: any,
  formData: FormData
): Promise<ActionResponse<{ role: string }>> {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { success: false, error: 'Please enter both username and password.' };
  }

  let roleToRedirect: string | null = null;

  try {
    const user = await UserRepository.findByUsername(username);
    if (!user) {
      return { success: false, error: 'Invalid username or password.' };
    }

    const hashed = hashPassword(password);
    if (user.passwordHash !== hashed) {
      return { success: false, error: 'Invalid username or password.' };
    }

    // Set cookie session
    await setSessionCookie({
      id: user.id,
      username: user.username,
      role: user.role
    });

    roleToRedirect = user.role;
  } catch (error: any) {
    return { success: false, error: error.message || 'An unexpected error occurred during login.' };
  }

  if (roleToRedirect) {
    redirect(`/${roleToRedirect}`);
  }

  return { success: false, error: 'Invalid username or password.' };
}

export async function logoutAction(): Promise<void> {
  await removeSessionCookie();
  redirect('/login');
}
