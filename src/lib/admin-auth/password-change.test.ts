import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isPasswordChangeRequiredError,
  passwordChangeRequiredCookie,
  postLoginPath,
  resolveAuthRedirect,
  validatePasswordChange,
} from './password-change.ts';

const redirect = (
  pathname: string,
  hasSession: boolean,
  passwordChangeRequired = false
) => resolveAuthRedirect({ pathname, hasSession, passwordChangeRequired });

describe('resolveAuthRedirect', () => {
  it('lets unauthenticated users reach /login', () => {
    assert.equal(redirect('/login', false), null);
  });

  it('sends unauthenticated users elsewhere to /login', () => {
    assert.equal(redirect('/', false), '/login');
    assert.equal(redirect('/database', false), '/login');
    assert.equal(redirect('/login/change-password', false), '/login');
  });

  it('forces a required password change', () => {
    for (const path of ['/', '/database', '/login']) {
      assert.equal(redirect(path, true, true), '/login/change-password');
    }
  });

  it('allows the change-password page when a change is required', () => {
    assert.equal(redirect('/login/change-password', true, true), null);
    assert.equal(redirect('/login/change-password/', true, true), null);
  });

  it('sends signed-in users away from the login pages', () => {
    assert.equal(redirect('/login', true), '/');
    assert.equal(redirect('/login/change-password', true), '/');
  });

  it('lets signed-in users through to other pages', () => {
    assert.equal(redirect('/database', true), null);
  });

  it('treats trailing slashes and nested paths consistently', () => {
    assert.equal(redirect('/login/', false), null);
    assert.equal(redirect('/login/', true), '/');
    assert.equal(
      redirect('/login/change-password/extra', true, true),
      '/login/change-password'
    );
  });
});

describe('postLoginPath', () => {
  it('routes to change-password only when required', () => {
    assert.equal(postLoginPath(true), '/login/change-password');
    assert.equal(postLoginPath(false), '/');
  });
});

describe('isPasswordChangeRequiredError', () => {
  const axiosError = (status: number, data: unknown) => ({
    isAxiosError: true,
    response: { status, data },
  });

  it('detects a 403 with the password-change conduitCode', () => {
    assert.equal(
      isPasswordChangeRequiredError(
        axiosError(403, { conduitCode: 'ADMIN_PASSWORD_CHANGE_REQUIRED' })
      ),
      true
    );
  });

  it('rejects anything else', () => {
    const cases: unknown[] = [
      axiosError(403, { conduitCode: 'FORBIDDEN' }),
      axiosError(401, { conduitCode: 'ADMIN_PASSWORD_CHANGE_REQUIRED' }),
      axiosError(403, null),
      { message: 'Network Error' },
      null,
      'ADMIN_PASSWORD_CHANGE_REQUIRED',
    ];
    for (const error of cases) {
      assert.equal(isPasswordChangeRequiredError(error), false);
    }
  });
});

describe('validatePasswordChange', () => {
  const issues = (
    oldPassword: string,
    newPassword: string,
    confirmPassword = newPassword
  ) => validatePasswordChange({ oldPassword, newPassword, confirmPassword });

  it('accepts a valid change', () => {
    assert.deepEqual(issues('old-secret', 'new-secret'), []);
  });

  it('requires the current password', () => {
    assert.deepEqual(issues('', 'new-secret'), [
      { path: 'oldPassword', message: 'Enter your current password' },
    ]);
  });

  it('enforces the minimum length', () => {
    assert.deepEqual(issues('old-secret', 'short'), [
      {
        path: 'newPassword',
        message: 'Password must be at least 8 characters long',
      },
    ]);
  });

  it('rejects reusing the current password', () => {
    assert.deepEqual(issues('same-secret', 'same-secret'), [
      {
        path: 'newPassword',
        message: 'New password must differ from the current one',
      },
    ]);
  });

  it('requires a matching confirmation', () => {
    assert.deepEqual(issues('old-secret', 'new-secret', 'new-secreT'), [
      { path: 'confirmPassword', message: 'Passwords do not match' },
    ]);
  });

  it('reports multiple issues at once', () => {
    assert.deepEqual(issues('', 'short', 'other'), [
      { path: 'oldPassword', message: 'Enter your current password' },
      {
        path: 'newPassword',
        message: 'Password must be at least 8 characters long',
      },
      { path: 'confirmPassword', message: 'Passwords do not match' },
    ]);
  });
});

describe('passwordChangeRequiredCookie', () => {
  it('prefixes the cookie name with the environment', () => {
    assert.equal(
      passwordChangeRequiredCookie('production'),
      'productionPasswordChangeRequired'
    );
  });
});
