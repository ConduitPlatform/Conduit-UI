import { expect, test } from '@playwright/test';
import {
  clearRecordedRequests,
  recordedRequests,
  resetMock,
} from './helpers/mock.ts';
import { REALM_ACME_ID } from './mock-admin/constants.ts';

test.describe('OAuth server', () => {
  test('enables the realm issuer, creates an application and shows the secret once', async ({
    page,
  }) => {
    await resetMock('realms');
    await page.goto(`/authentication/teams/${REALM_ACME_ID}?mode=realm`);
    await expect(page.getByText('OAuth server', { exact: true })).toBeVisible();
    await expect(
      page.getByText('appear here once the server is enabled')
    ).toBeVisible();
    await expect(page.getByText('OAuth applications')).toHaveCount(0);

    await page.getByLabel('Enable OAuth server').click();
    await page.getByRole('button', { name: 'Save changes' }).last().click();
    await expect(
      page.getByText('A login URL is required to enable the OAuth server')
    ).toBeVisible();

    await page.getByLabel('Login URL').fill('https://login.example.com');
    await page.getByRole('button', { name: 'Save changes' }).last().click();
    await expect(
      page.getByText('OAuth server saved', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText('http://127.0.0.1:3000/hook/authentication/oidc/acme', {
        exact: true,
      })
    ).toBeVisible();
    await expect(
      page.getByText(
        'http://127.0.0.1:3000/hook/authentication/oidc/acme/.well-known/openid-configuration'
      )
    ).toBeVisible();
    const patches = await recordedRequests({
      method: 'PATCH',
      path: `/authentication/teams/${REALM_ACME_ID}/realm`,
    });
    expect(patches.at(-1)?.body).toMatchObject({
      oauthServer: { enabled: true, loginUrl: 'https://login.example.com' },
    });

    await expect(page.getByText('No applications yet.')).toBeVisible();
    await page.getByRole('button', { name: 'Create application' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Name').fill('Portal');
    const uris = dialog.getByPlaceholder('Type a redirect URI');
    await uris.fill('http://example.com/cb');
    await uris.press('Enter');
    await dialog.getByRole('button', { name: 'Create' }).click();
    await expect(
      dialog.getByText('http is only allowed for localhost')
    ).toBeVisible();
    await dialog
      .getByRole('button', { name: 'Remove http://example.com/cb' })
      .click({ force: true });
    await uris.fill('https://app.example.com/cb');
    await uris.press('Enter');
    await dialog.getByRole('button', { name: 'Create' }).click();

    const secretDialog = page.getByRole('dialog', {
      name: 'Application created',
    });
    const secret = secretDialog.locator('code').last();
    await expect(secret).toContainText('secret-');
    await secretDialog.getByRole('button', { name: "I've copied it" }).click();
    await expect(secretDialog).toHaveCount(0);
    await expect(
      page.getByRole('cell', { name: 'Portal', exact: true })
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole('cell', { name: 'Portal', exact: true })
    ).toBeVisible();
    await expect(page.getByText('secret-')).toHaveCount(0);

    await clearRecordedRequests();
    await page.getByRole('button', { name: 'Edit Portal' }).click();
    await page.getByRole('dialog').getByLabel('Name').fill('Portal 2');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Save' })
      .click();
    await expect(
      page.getByText('Application saved', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'Portal 2', exact: true })
    ).toBeVisible();
    const edits = await recordedRequests({ method: 'PATCH' });
    expect(edits.map(request => request.body)).toEqual([{ name: 'Portal 2' }]);
  });

  test('configures the global issuer', async ({ page }) => {
    await resetMock('realms');
    await page.goto('/authentication/settings');
    await expect(
      page.getByText(/only users without a home realm/)
    ).toBeVisible();
    await page.getByLabel('Enable OAuth server').click();
    await page.getByLabel('Login URL').fill('https://login.example.com');
    await expect(page.getByLabel('Allow guests')).toHaveCount(0);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(
      page.getByText('OAuth server saved', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText('http://127.0.0.1:3000/hook/authentication/oidc', {
        exact: true,
      })
    ).toBeVisible();
    const patches = await recordedRequests({
      method: 'PATCH',
      path: '/config/authentication',
    });
    expect(patches.at(-1)?.body).toMatchObject({
      config: { oauthServer: { enabled: true } },
    });
  });

  test('edits the OAuth rate limits', async ({ page }) => {
    await resetMock('realms');
    await page.goto('/authentication/settings');
    await clearRecordedRequests();
    await page.getByLabel('Token max requests').fill('5');
    await page.getByRole('button', { name: 'Save rate limits' }).click();
    await expect(
      page.getByText('Rate limits saved', { exact: true })
    ).toBeVisible();
    const patches = await recordedRequests({
      method: 'PATCH',
      path: '/config/authentication',
    });
    expect(patches.at(-1)?.body).toEqual({
      config: {
        oauthServer: {
          rateLimits: { token: { maxRequests: 5, resetInterval: 900 } },
        },
      },
    });
    await page.reload();
    await expect(page.getByLabel('Token max requests')).toHaveValue('5');
  });

  test('resets the issuer and rotates the signing keys', async ({ page }) => {
    await resetMock('realms');
    await page.goto('/authentication/settings');
    await page.getByLabel('Enable OAuth server').click();
    await page.getByLabel('Login URL').fill('https://login.example.com');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(
      page.getByText('OAuth server saved', { exact: true })
    ).toBeVisible();

    await clearRecordedRequests();
    await page.getByRole('button', { name: 'Reset issuer' }).click();
    await expect(page.getByRole('alertdialog')).toContainText(
      'All grants are revoked even if the host URL has not changed'
    );
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Reset issuer' })
      .click();
    await expect(page.getByText('Issuer reset', { exact: true })).toBeVisible();
    expect(
      await recordedRequests({
        method: 'POST',
        path: '/authentication/oauth-server/reset-issuer',
      })
    ).toHaveLength(1);

    await page
      .getByRole('button', { name: 'Rotate OIDC signing keys' })
      .click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Rotate', exact: true })
      .click();
    await expect(
      page.getByText('OIDC signing keys rotated', { exact: true })
    ).toBeVisible();
  });
});
