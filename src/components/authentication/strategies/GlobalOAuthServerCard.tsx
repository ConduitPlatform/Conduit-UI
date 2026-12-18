'use client';
import { useRouter } from 'next/navigation';
import { OAuthRateLimitsCard } from '@/components/authentication/oauthServer/OAuthRateLimitsCard';
import { OAuthServerCard } from '@/components/authentication/oauthServer/OAuthServerCard';
import { unwrapActionResult } from '@/lib/api/action-result';
import { updateAuthenticationSettings } from '@/lib/api/authentication';
import type { OAuthRateLimits, OAuthServerSettings } from '@/lib/models/OAuth';

/** OAuth server of the global issuer (users without a home realm). */
export function GlobalOAuthServerCard({
  settings,
}: Readonly<{
  settings: OAuthServerSettings & { rateLimits?: OAuthRateLimits };
}>) {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-3">
      <OAuthServerCard
        realm={null}
        settings={settings}
        onSave={async oauthServer => {
          unwrapActionResult(
            await updateAuthenticationSettings({ oauthServer })
          );
          // Re-read the config: the issuer is only known after the first enable.
          router.refresh();
        }}
        onIssuerReset={() => router.refresh()}
      />
      {settings.rateLimits && (
        <OAuthRateLimitsCard
          limits={settings.rateLimits}
          onSave={async rateLimits => {
            unwrapActionResult(
              await updateAuthenticationSettings({
                oauthServer: { rateLimits },
              })
            );
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
