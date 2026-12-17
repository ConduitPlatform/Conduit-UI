'use client';
import { useRouter } from 'next/navigation';
import { OAuthServerCard } from '@/components/authentication/oauthServer/OAuthServerCard';
import { unwrapActionResult } from '@/lib/api/action-result';
import { updateAuthenticationSettings } from '@/lib/api/authentication';
import type { OAuthServerSettings } from '@/lib/models/OAuth';

/** OAuth server of the global issuer (users without a home realm). */
export function GlobalOAuthServerCard({
  settings,
}: Readonly<{ settings: OAuthServerSettings }>) {
  const router = useRouter();
  return (
    <OAuthServerCard
      realm={null}
      settings={settings}
      onSave={async oauthServer => {
        unwrapActionResult(await updateAuthenticationSettings({ oauthServer }));
        // Re-read the config: the issuer is only known after the first enable.
        router.refresh();
      }}
      onIssuerReset={() => router.refresh()}
    />
  );
}
