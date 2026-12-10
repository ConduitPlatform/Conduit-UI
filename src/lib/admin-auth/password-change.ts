export const LOGIN_PATH = '/login';
export const CHANGE_PASSWORD_PATH = '/login/change-password';
export const PASSWORD_CHANGE_REQUIRED_CODE = 'ADMIN_PASSWORD_CHANGE_REQUIRED';
export const PASSWORD_CHANGE_REQUIRED_PARAM = 'password-change-required';
export const PASSWORD_CHANGE_MIN_LENGTH = 8;

export const passwordChangeRequiredCookie = (env: string) =>
  `${env}PasswordChangeRequired`;

const trimTrailingSlash = (pathname: string) =>
  pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

export const isLoginPath = (pathname: string) =>
  trimTrailingSlash(pathname) === LOGIN_PATH;

export const isChangePasswordPath = (pathname: string) =>
  trimTrailingSlash(pathname) === CHANGE_PASSWORD_PATH;

export type AuthRouteState = {
  pathname: string;
  hasSession: boolean;
  passwordChangeRequired: boolean;
};

/** Returns the path to redirect to, or null when the request may proceed. */
export function resolveAuthRedirect({
  pathname,
  hasSession,
  passwordChangeRequired,
}: AuthRouteState): string | null {
  if (!hasSession) return isLoginPath(pathname) ? null : LOGIN_PATH;
  if (passwordChangeRequired) {
    return isChangePasswordPath(pathname) ? null : CHANGE_PASSWORD_PATH;
  }
  if (isLoginPath(pathname) || isChangePasswordPath(pathname)) return '/';
  return null;
}

export const postLoginPath = (passwordChangeRequired: boolean) =>
  passwordChangeRequired ? CHANGE_PASSWORD_PATH : '/';

export function isPasswordChangeRequiredError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const response = (error as { response?: unknown }).response;
  if (typeof response !== 'object' || response === null) return false;
  const { status, data } = response as { status?: unknown; data?: unknown };
  if (status !== 403 || typeof data !== 'object' || data === null) return false;
  return (
    (data as { conduitCode?: unknown }).conduitCode ===
    PASSWORD_CHANGE_REQUIRED_CODE
  );
}

export type PasswordChangeValues = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type PasswordChangeIssue = {
  path: keyof PasswordChangeValues;
  message: string;
};

export function validatePasswordChange({
  oldPassword,
  newPassword,
  confirmPassword,
}: PasswordChangeValues): PasswordChangeIssue[] {
  const issues: PasswordChangeIssue[] = [];
  if (!oldPassword) {
    issues.push({
      path: 'oldPassword',
      message: 'Enter your current password',
    });
  }
  if (newPassword.length < PASSWORD_CHANGE_MIN_LENGTH) {
    issues.push({
      path: 'newPassword',
      message: `Password must be at least ${PASSWORD_CHANGE_MIN_LENGTH} characters long`,
    });
  } else if (newPassword === oldPassword) {
    issues.push({
      path: 'newPassword',
      message: 'New password must differ from the current one',
    });
  }
  if (confirmPassword !== newPassword) {
    issues.push({ path: 'confirmPassword', message: 'Passwords do not match' });
  }
  return issues;
}
