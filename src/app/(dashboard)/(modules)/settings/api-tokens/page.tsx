import { getApiTokens } from '@/lib/api/api-tokens';
import { getAdminById } from '@/lib/api/settings/admins';
import { ApiTokensPage } from '@/components/settings/api-tokens/ApiTokensPage';

export default async function SettingsApiTokens() {
  const [{ tokens }, admin] = await Promise.all([
    getApiTokens(),
    getAdminById('me'),
  ]);

  return <ApiTokensPage initialTokens={tokens} hasTwoFa={admin.hasTwoFA} />;
}
