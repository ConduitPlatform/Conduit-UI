import type {
  RealmConnection,
  RealmOAuthServerSettings,
} from '@/lib/models/OAuth';
import type { Team } from '@/lib/models/Team';

/**
 * Authentication realms: shapes of the admin API (see the realms admin API contract).
 * A realm is a top-level team that owns an identity (home strategies) and policies.
 */

export const OAUTH_PROVIDER_KEYS = [
  'apple',
  'bitbucket',
  'facebook',
  'figma',
  'github',
  'gitlab',
  'google',
  'linkedin',
  'microsoft',
  'reddit',
  'slack',
  'twitch',
  'twitter',
] as const;

export type OAuthProviderKey = (typeof OAUTH_PROVIDER_KEYS)[number];

export type RealmMembershipType = 'home' | 'guest';

export type RealmOAuthStrategy = {
  enabled: boolean;
  /** Credentials are optional: empty/absent means "inherit the global provider config". */
  clientId?: string;
  /** Write-only. Reads return `hasClientSecret` instead. */
  clientSecret?: string;
  /** Read-only. */
  hasClientSecret?: boolean;
  redirect_uri?: string;
  accountLinking?: boolean;
  /** Apple only. Write-only. Reads return `hasPrivateKey`. */
  privateKey?: string;
  /** Read-only. */
  hasPrivateKey?: boolean;
  /** Apple only. */
  teamId?: string;
  /** Apple only. */
  keyId?: string;
};

/** OAuth credential fields a realm can override. `null` in a PATCH clears the stored value. */
export const OAUTH_CREDENTIAL_FIELDS = [
  'clientId',
  'clientSecret',
  'redirect_uri',
  'privateKey',
  'teamId',
  'keyId',
] as const;

export type OAuthCredentialField = (typeof OAUTH_CREDENTIAL_FIELDS)[number];

export type RealmStrategies = {
  local: { enabled: boolean; verificationRequired?: boolean };
  username: { enabled: boolean };
  magicLink: { enabled: boolean };
  phone: { enabled: boolean };
  metamask: { enabled: boolean };
  biometric: { enabled: boolean };
  oauth: Partial<Record<OAuthProviderKey, RealmOAuthStrategy>>;
  /** Conduit OAuth connections this realm allows. Absent on backends without them. */
  connections?: RealmConnection[];
};

export type RealmPolicies = {
  requireTwoFa: boolean;
  requireVerifiedEmail: boolean;
  /** `[]` = any client. */
  allowedClientIds: string[];
  guests: {
    allowed: boolean;
    /** Realm team ids. `[]` = any home realm, including global. */
    allowedHomeRealms: string[];
    /**
     * Linked guests can sign in here with their own credentials. Absent on backends that
     * predate account linking (treated as `true`).
     */
    directSignIn?: boolean;
  };
  /**
   * Session overrides. Absent on backends that predate configurable refresh tokens.
   * `null` means inherit the global value; a realm can only tighten it (shorter expiry,
   * lower cap, extension disabled), which the backend enforces.
   */
  session?: RealmSessionPolicy;
};

export type RealmRefreshTokenPolicy = {
  /** ms; `null` inherits `refreshTokens.expiryPeriod`. */
  expiryPeriod: number | null;
  /** `null` inherits `refreshTokens.extendable`; `false` disables extension. */
  extendable: boolean | null;
  /** ms; `null` inherits `refreshTokens.maxLifetime`. */
  maxLifetime: number | null;
};

export type RealmSessionPolicy = {
  refreshTokens: RealmRefreshTokenPolicy;
};

/**
 * Account linking across realms. `inbound`: accounts from other realms may connect into
 * this realm. `outbound`: this realm's accounts may connect into other realms.
 */
export type RealmLinking = {
  inbound: boolean;
  outbound: boolean;
};

export type RealmRegistration = {
  allowWithoutInvite: boolean;
};

export type RealmSettings = {
  _id: string;
  /** Team _id. */
  team: string;
  active: boolean;
  strategies: RealmStrategies;
  registration: RealmRegistration;
  policies: RealmPolicies;
  /** Absent on backends that predate account linking (treated as the defaults). */
  linking?: RealmLinking;
  /** Absent on backends without the OAuth server. */
  oauthServer?: RealmOAuthServerSettings;
  createdAt: string;
  updatedAt: string;
};

export type RealmCounts = {
  home: number;
  guest: number;
};

/** Admin list/detail item. Secrets inside `settings` are masked (`has*` flags). */
export type Realm = {
  /** Team with `realm.enabled === true`. */
  team: Team;
  settings: RealmSettings;
  counts: RealmCounts;
};

export type RealmMembership = {
  _id: string;
  user: string;
  /** Realm team id. */
  realm: string;
  type: RealmMembershipType;
  createdAt: string;
};

export type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/**
 * One OAuth row of a PATCH body. A credential field (and `accountLinking`) set to `null`
 * clears the stored value so the provider inherits the global config again; omitted
 * keeps it.
 */
export type RealmOAuthPatch = Partial<
  Omit<RealmOAuthStrategy, OAuthCredentialField | 'accountLinking'>
> & { [K in OAuthCredentialField]?: string | null } & {
  /** `null` drops the realm override: the global provider setting applies again. */
  accountLinking?: boolean | null;
};

export type RealmStrategiesPatch = Omit<
  DeepPartial<RealmStrategies>,
  'oauth' | 'local'
> & {
  local?: {
    enabled?: boolean;
    /** `null` drops the realm override: the global `local.verification.required` applies. */
    verificationRequired?: boolean | null;
  };
  oauth?: Partial<Record<OAuthProviderKey, RealmOAuthPatch>>;
  /** Replaces the whole list. */
  connections?: RealmConnection[];
};

/** Settings fields shared by the promote (POST) and update (PATCH) request bodies. */
export type RealmSettingsPayload = {
  slug?: string;
  active?: boolean;
  strategies?: RealmStrategiesPatch;
  policies?: DeepPartial<RealmPolicies>;
  registration?: Partial<RealmRegistration>;
  linking?: Partial<RealmLinking>;
  /** `issuer` is read-only and ignored. */
  oauthServer?: Partial<Omit<RealmOAuthServerSettings, 'issuer'>>;
};

/** Body of `POST /authentication/teams/:teamId/realm`. The server fills anything omitted. */
export type PromoteRealmBody = Omit<RealmSettingsPayload, 'slug'> & {
  slug: string;
};

/**
 * Body of `PATCH /authentication/teams/:teamId/realm` (deep merge, arrays replace).
 * Changing the slug requires `force: true`, so `slug` is only allowed together with it.
 * A credential field sent as `null` clears the stored value (see `RealmOAuthPatch`).
 */
export type UpdateRealmBody =
  | (Omit<RealmSettingsPayload, 'slug'> & { slug?: never; force?: boolean })
  | (RealmSettingsPayload & { slug: string; force: true });

/** Raw `DELETE /authentication/teams/:teamId/realm` response. */
export type DemoteRealmResponse = {
  message: string;
  blockedUsers: number;
};

/** A realm as the user-realms endpoint names it. */
export type UserRealmSummary = {
  _id: string;
  name: string;
  slug: string;
};

/** `GET /authentication/users/:id/realms`: the home realm and every realm the user is linked into. */
export type UserRealms = {
  /** `null` for a global user (no home realm). */
  home: UserRealmSummary | null;
  guests: (UserRealmSummary & { createdAt: string })[];
};
