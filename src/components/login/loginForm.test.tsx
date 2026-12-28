import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from './loginForm';

const adminLogin = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@/lib/api', () => ({
  adminLogin,
  loginSecondFactor: vi.fn(),
}));

function openLogin(isSecureContext: boolean, secureCookies: boolean) {
  vi.stubGlobal('isSecureContext', isSecureContext);
  adminLogin.mockResolvedValue({
    twoFaRequired: false,
    passwordChangeRequired: false,
  });
  render(<LoginForm envs={['Local']} secureCookies={secureCookies} />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  adminLogin.mockReset();
});

describe('LoginForm', () => {
  it('asks for HTTPS and does not send the password when the login cannot be kept', () => {
    openLogin(false, true);

    expect(screen.getByRole('alert')).toHaveTextContent('HTTPS is required');
    const submit = screen.getByRole('button', { name: 'Sign In' });
    expect(submit).toBeDisabled();
    fireEvent.click(submit);
    expect(adminLogin).not.toHaveBeenCalled();
  });

  it.each([
    ['over HTTPS or on localhost', true, true],
    ['when the cookies are not Secure (development)', false, false],
  ])('logs in %s', async (_name, isSecureContext, secureCookies) => {
    openLogin(isSecureContext, secureCookies);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    await vi.waitFor(() => expect(adminLogin).toHaveBeenCalledOnce());
  });
});
