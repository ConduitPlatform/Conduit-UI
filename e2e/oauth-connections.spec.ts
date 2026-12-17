import { expect, test } from '@playwright/test';
import {
  clearRecordedRequests,
  inspectAuth,
  recordedRequests,
  resetMock,
} from './helpers/mock.ts';
import { REALM_ACME_ID } from './mock-admin/constants.ts';

const ISSUER = 'https://auth.remote.test/hook/authentication/oidc/acme';

test.describe('Conduit OAuth connections', () => {
  test('adds a connection with discovery, then allows it on a realm', async ({
    page,
  }) => {
    await resetMock('realms');
    await page.goto('/authentication/strategies');
    await expect(
      page.getByRole('heading', { name: 'Conduit OAuth' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Add connection' }).click();
    await page.getByLabel('Display name').fill('Remote Acme');
    await expect(page.getByLabel('Slug')).toHaveValue('remote-acme');
    await expect(
      page.getByRole('textbox', { name: 'Callback URL' })
    ).toHaveValue(/\/hook\/authentication\/conduit\/remote-acme$/);
    await page.getByLabel('Issuer URL').fill(ISSUER);
    await page.getByRole('button', { name: 'Discover' }).click();
    const discovery = page.getByTestId('discovery-result');
    await expect(discovery).toContainText('acme');
    await expect(discovery).toContainText(`${ISSUER}/authorize`);
    await page.getByLabel('Client id').fill('conduit-ui');
    await page.getByLabel('Client secret').fill('remote-secret');

    await clearRecordedRequests();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Add connection' })
      .click();
    await expect(page.getByText('Connection added')).toBeVisible();
    await expect(page.getByText(ISSUER, { exact: true })).toBeVisible();
    await expect(page.getByText('Allowed by 0 realms')).toBeVisible();

    const created = await recordedRequests({
      method: 'POST',
      path: '/authentication/oauth-connections',
    });
    expect(created.map(request => request.body)).toEqual([
      expect.objectContaining({
        slug: 'remote-acme',
        type: 'conduit',
        clientSecret: 'remote-secret',
        trustEmail: false,
        accountLinking: false,
      }),
    ]);
    expect(await page.content()).not.toContain('remote-secret');

    await page.goto(`/authentication/teams/${REALM_ACME_ID}?mode=realm`);
    await expect(page.getByText('Conduit connections')).toBeVisible();
    await page.getByText('None allowed').click();
    await page.getByRole('option', { name: /remote-acme/ }).click();
    await page.keyboard.press('Escape');

    await clearRecordedRequests();
    await page
      .getByRole('button', { name: 'Save changes', disabled: false })
      .click();
    await expect(page.getByText('Realm identity saved')).toBeVisible();

    const { connections, realmSettings } = await inspectAuth<{
      connections: Array<{ _id: string }>;
      realmSettings: Array<{
        team: string;
        strategies: { connections?: unknown };
      }>;
    }>();
    const acme = realmSettings.find(item => item.team === REALM_ACME_ID);
    expect(acme?.strategies.connections).toEqual([
      { connection: connections[0]._id },
    ]);

    await page.goto('/authentication/strategies');
    await expect(page.getByText('Allowed by 1 realm')).toBeVisible();
  });

  test('shows a discovery error for an issuer that is not a Conduit', async ({
    page,
  }) => {
    await resetMock('realms');
    await page.goto('/authentication/strategies');
    await page.getByRole('button', { name: 'Add connection' }).click();
    await page.getByLabel('Issuer URL').fill('https://nope.test/foo');
    await page.getByRole('button', { name: 'Discover' }).click();
    await expect(page.getByRole('alert')).toContainText('Not a Conduit issuer');
  });
});
