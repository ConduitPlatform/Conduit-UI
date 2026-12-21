'use client';
import { OAuthServerCard } from '@/components/authentication/oauthServer/OAuthServerCard';
import { unwrapActionResult } from '@/lib/api/action-result';
import { getRealm, updateRealm } from '@/lib/api/authentication';
import type { RealmOAuthServerSettings } from '@/lib/models/OAuth';
import type { Realm } from '@/lib/models/Realm';

/** OAuth server of a realm. Rendered only when the backend reports `oauthServer`. */
export function RealmOAuthServerCard({
  realm,
  settings,
  onChange,
}: Readonly<{
  realm: Realm;
  settings: RealmOAuthServerSettings;
  onChange: (realm: Realm) => void;
}>) {
  return (
    <OAuthServerCard
      realm={realm.team._id}
      settings={settings}
      onSave={async oauthServer => {
        onChange(
          unwrapActionResult(await updateRealm(realm.team._id, { oauthServer }))
        );
      }}
      onIssuerReset={async () => onChange(await getRealm(realm.team._id))}
    />
  );
}
