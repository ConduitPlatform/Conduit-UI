'use client';
import { useEffect, useState } from 'react';
import type { OAuthConnection } from '@/lib/models/OAuth';
import type { OAuthProviderKey, Realm } from '@/lib/models/Realm';
import type { Team } from '@/lib/models/Team';
import { RealmEmptyState } from '@/components/authentication/teams/manageTeam/realm/RealmEmptyState';
import { RealmIdentityCard } from '@/components/authentication/teams/manageTeam/realm/RealmIdentityCard';
import { RealmOAuthServerCard } from '@/components/authentication/teams/manageTeam/realm/RealmOAuthServerCard';
import { RealmPoliciesCard } from '@/components/authentication/teams/manageTeam/realm/RealmPoliciesCard';
import { RealmStatusStrip } from '@/components/authentication/teams/manageTeam/realm/RealmStatusStrip';

/**
 * Content of the team's Realm tab. Switches on `team.realm?.enabled`:
 * not a realm -> explanation and promotion; realm -> status strip plus the Identity
 * and Policies cards, which save independently, and the OAuth server card when supported.
 */
export default function RealmTab({
  team,
  realm: initialRealm,
  memberCount,
  globalAccountLinking,
  globalVerificationRequired,
  supportsLinking,
  connections,
  connectionsError,
  connectionsCount,
}: Readonly<{
  team: Team;
  /** Loaded by the page when the team is a realm; null if that read failed. */
  realm: Realm | null;
  memberCount: number;
  /** Global `accountLinking` per OAuth provider: the baseline realms inherit. */
  globalAccountLinking?: Partial<Record<OAuthProviderKey, boolean>>;
  /** Global `local.verification.required`: what a realm inherits for verification. */
  globalVerificationRequired?: boolean;
  /** The authentication config reports `teams.realms.identityMode` (linking is supported). */
  supportsLinking?: boolean;
  /** Conduit OAuth connections; undefined when the backend does not support them. */
  connections?: OAuthConnection[];
  /** Why the connections could not be loaded, when they failed for another reason than being unsupported. */
  connectionsError?: string;
  /** Total number of connections on the backend. */
  connectionsCount?: number;
}>) {
  const [realm, setRealm] = useState<Realm | null>(initialRealm);
  useEffect(() => {
    setRealm(initialRealm);
  }, [initialRealm]);

  if (!team.realm?.enabled) {
    return (
      <RealmEmptyState
        team={team}
        memberCount={memberCount}
        supportsLinking={supportsLinking}
      />
    );
  }

  if (!realm) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Could not load this realm&apos;s settings. Reload the page to try again.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <RealmStatusStrip realm={realm} onChange={setRealm} />
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <RealmIdentityCard
          realm={realm}
          globalAccountLinking={globalAccountLinking}
          globalVerificationRequired={globalVerificationRequired}
          connections={connections}
          connectionsError={connectionsError}
          connectionsCount={connectionsCount}
          onChange={setRealm}
        />
        <RealmPoliciesCard realm={realm} onChange={setRealm} />
      </div>
      {realm.settings.oauthServer && (
        <RealmOAuthServerCard
          realm={realm}
          settings={realm.settings.oauthServer}
          onChange={setRealm}
        />
      )}
    </div>
  );
}
