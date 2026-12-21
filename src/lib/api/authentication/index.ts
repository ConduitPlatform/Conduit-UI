'use server';
import mergeWith from 'lodash/mergeWith';
import { getApiClient } from '@/lib/api';
import { type ActionResult, runAction } from '@/lib/api/action-result';
import { TeamUser, User, UserTeamMembership } from '@/lib/models/User';
import type { UserAuthPatch } from '@/lib/authentication/userPatch';
import {
  normalizeCapabilities,
  type UserAdminCapabilities,
} from '@/lib/authentication/userCapabilities';
import {
  AuthenticationConfig,
  AuthenticationConfigPatch,
  AuthenticationConfigResponse,
} from '@/lib/models/authentication';
import { Team } from '@/lib/models/Team';
import { TeamInvite } from '@/lib/models/TeamInvite';
import {
  DemoteRealmResponse,
  PromoteRealmBody,
  Realm,
  RealmMembershipType,
  UpdateRealmBody,
  UserRealms,
} from '@/lib/models/Realm';

export const getUsers = async (
  skip: number,
  limit: number,
  params?: {
    sort?: string;
    search?: string;
    isActive?: boolean;
    isVerified?: boolean;
    isAnonymous?: boolean;
    hasTwoFA?: boolean;
    provider?: string;
    /** Realm team id, or `'global'` for users without a home realm. */
    homeRealm?: string;
    /** Realm team id the user is a member of (home or guest). */
    realm?: string;
  }
): Promise<{ users: User[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/users`, {
    params: {
      skip,
      limit,
      ...params,
    },
  });
  return res.data;
};

/** Returns an `ActionResult`: branch on `result.code`. */
export const createUser = async (
  email: string,
  password: string,
  options?: { homeRealm?: string }
): Promise<ActionResult<User>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<User>(`/authentication/users`, {
      email,
      password,
      ...(options?.homeRealm ? { homeRealm: options.homeRealm } : {}),
    });
    return res.data;
  });
export const deleteUser = async (userId: string): Promise<string> => {
  const res = await (
    await getApiClient()
  ).delete(`/authentication/users/${userId}`);
  return res.data;
};
export const blockUnblockUser = async (
  userId: string,
  block: boolean
): Promise<string> => {
  const res = await (
    await getApiClient()
  ).post(`/authentication/users/${userId}/${block ? 'block' : 'unblock'}`);
  return res.data;
};
export const getTeam = async (teamId: string): Promise<Team> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/teams/${teamId}`);
  return res.data;
};
export const getTeams = async (
  skip: number,
  limit: number,
  params?: {
    sort?: string;
    search?: string;
    parentTeam?: string;
    /** Only realm teams. */
    realm?: boolean;
  }
): Promise<{ teams: Team[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/teams`, {
    params: {
      skip,
      limit,
      ...params,
    },
  });
  return res.data;
};
export const getTeamMembers = async (
  teamId: string,
  skip: number,
  limit: number,
  params?: {
    sort?: string;
    search?: string;
  }
): Promise<{ members: TeamUser[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/teams/${teamId}/members`, {
    params: {
      skip,
      limit,
      ...params,
    },
  });
  return res.data;
};
/**
 * Returns an `ActionResult`: branch on `result.code` (e.g. `GUESTS_NOT_ALLOWED`).
 * Inside a realm the backend classifies each user as home or guest.
 */
export const addTeamMembers = async (
  teamId: string,
  members: User[]
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(`/authentication/teams/${teamId}/members`, {
      members: members.map(member => member._id),
    });
    return res.data;
  });
export const createTeam = async (
  name: string,
  params?: {
    isDefault?: boolean;
    parentTeam?: string;
  }
): Promise<Team> => {
  const res = await (
    await getApiClient()
  ).post(`/authentication/teams`, {
    name,
    ...params,
  });
  return res.data;
};
/** Returns an `ActionResult`: backend refusals (e.g. a realm as default team) carry their message. */
export const updateTeam = async (data: {
  _id: string;
  name?: string;
  isDefault?: boolean;
}): Promise<ActionResult<Team>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch<Team>(`/authentication/teams/${data._id}`, {
      ...data,
    });
    return res.data;
  });
export const deleteTeam = async (teamId: string) => {
  const res = await (
    await getApiClient()
  ).delete(`/authentication/teams/${teamId}`);
  return res.data;
};
export const getAuthenticationSettings =
  async (): Promise<AuthenticationConfigResponse> => {
    const res = await (
      await getApiClient()
    ).get<AuthenticationConfigResponse>('config/authentication');
    return res.data;
  };

export const patchAuthenticationSettings = async (
  data: Partial<AuthenticationConfig>
) => {
  await (
    await getApiClient()
  ).patch<AuthenticationConfigResponse>(`/config/authentication`, {
    config: { ...data },
  });
};

/**
 * Rotates the JWT signing key. Returns an `ActionResult`; the previous key keeps
 * verifying tokens until it is retired.
 */
export const rotateSigningKey = async (): Promise<
  ActionResult<{ kid: string; previousKid: string }>
> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<{ kid: string; previousKid: string }>(
      `/authentication/signing-keys/rotate`
    );
    return res.data;
  });

/**
 * Settings save that reports failures as an `ActionResult`, so the backend's refusal
 * message (e.g. an identity mode that cannot return to shared) reaches the UI. Use
 * `unwrapActionResult` to throw it into `useSettingsSave`.
 */
export const updateAuthenticationSettings = async (
  data: AuthenticationConfigPatch
): Promise<ActionResult<void>> =>
  runAction(async () => {
    await (
      await getApiClient()
    ).patch<AuthenticationConfigResponse>(`/config/authentication`, {
      config: { ...data },
    });
  });

function definedConfig<T>(value: T): T {
  if (Array.isArray(value))
    return value.map(entry => definedConfig(entry)) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).flatMap(
        ([key, entry]) =>
          entry === undefined ? [] : [[key, definedConfig(entry)]]
      )
    ) as T;
  }
  return value;
}

/** Read–modify–write: merges `partial` into current config before PATCH (safe for strategy-only updates). */
export const patchAuthenticationSettingsMerged = async (
  partial: Partial<AuthenticationConfig>
) => {
  const { config } = await getAuthenticationSettings();
  // Replace lists and drop undefined. Index-merging an allowlist keeps removed names.
  const merged = mergeWith(
    {},
    config,
    definedConfig(partial),
    (_current: unknown, incoming: unknown) =>
      Array.isArray(incoming) ? incoming.slice() : undefined
  ) as AuthenticationConfig;
  await patchAuthenticationSettings(merged);
};

export const patchUser = async (userId: string, data: UserAuthPatch) => {
  const res = await (
    await getApiClient()
  ).patch<User>(`/authentication/users/${userId}`, data);
  return res.data;
};

/** `ActionResult` variant of `patchUser`. The body is an explicit allow-list. */
export const updateUser = async (
  userId: string,
  data: UserAuthPatch
): Promise<ActionResult<User>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch<User>(`/authentication/users/${userId}`, data);
    return res.data;
  });

/**
 * `GET /authentication/users/:id`. Call it only when the backend advertises
 * `getUserById`. A missing user comes back as `NOT_FOUND`.
 */
export const getUserById = async (
  userId: string
): Promise<ActionResult<User>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get<User>(`/authentication/users/${encodeURIComponent(userId)}`);
    return res.data;
  });
/** 404 or any failure means a legacy backend. Callers hide every gated control. */
export const getUserAdminCapabilities = async (): Promise<
  ActionResult<UserAdminCapabilities>
> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get<unknown>('/authentication/users/capabilities');
    return normalizeCapabilities(res.data);
  });

export const deleteUserResult = async (
  userId: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).delete<string>(`/authentication/users/${userId}`);
    return res.data;
  });

export const blockUserResult = async (
  userId: string,
  block: boolean
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(
      `/authentication/users/${userId}/${block ? 'block' : 'unblock'}`
    );
    return res.data;
  });

export const setUserPassword = async (
  userId: string,
  password: string,
  revokeSessions = true
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(`/authentication/users/${userId}/password`, {
      password,
      revokeSessions,
    });
    return res.data;
  });

export const sendUserPasswordReset = async (
  userId: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(`/authentication/users/${userId}/password-reset`);
    return res.data;
  });

export const resetUserTwoFa = async (
  userId: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(`/authentication/users/${userId}/two-fa/reset`);
    return res.data;
  });

export const getUserTeams = async (
  userId: string,
  params?: { skip?: number; limit?: number; search?: string }
): Promise<ActionResult<{ teams: UserTeamMembership[]; count: number }>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get<{ teams: UserTeamMembership[]; count: number }>(
      `/authentication/users/${userId}/teams`,
      { params }
    );
    return res.data;
  });

/** Adds members by id. `addTeamMembers` takes full user rows. */
export const addTeamMemberIds = async (
  teamId: string,
  memberIds: string[]
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<string>(`/authentication/teams/${teamId}/members`, {
      members: memberIds,
    });
    return res.data;
  });

export const deleteUsers = async (ids: string[]) => {
  const res = await (
    await getApiClient()
  ).delete<string>('/authentication/users', { params: { ids } });
  return res.data;
};

export const toggleUsersBlock = async (ids: string[], block: boolean) => {
  const res = await (
    await getApiClient()
  ).post<string>('/authentication/users/toggle', { ids, block });
  return res.data;
};

/** Returns an `ActionResult`: branch on `result.code` (e.g. `HOME_USER_REMOVAL`). */
export const removeTeamMembers = async (
  teamId: string,
  memberIds: string[]
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).delete<string>(`/authentication/teams/${teamId}/members`, {
      params: { members: memberIds },
    });
    return res.data;
  });

/** Returns an `ActionResult`: branch on `result.code`. */
export const patchTeamMembersRoles = async (
  teamId: string,
  memberIds: string[],
  role: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch<string>(`/authentication/teams/${teamId}/members`, {
      members: memberIds,
      role,
    });
    return res.data;
  });

export const getTeamInvites = async (
  teamId: string,
  skip: number,
  limit: number
): Promise<{ invites: TeamInvite[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/teams/${teamId}/invites`, {
    params: { skip, limit },
  });
  return res.data;
};

export const createPersistentInvite = async (
  teamId: string,
  role: string,
  userData?: Record<string, unknown>
): Promise<string> => {
  const res = await (
    await getApiClient()
  ).post<{ result: string }>(
    `/authentication/teams/${teamId}/invite/persistent`,
    {
      role,
      userData,
    }
  );
  return res.data.result;
};

export const deletePersistentInvite = async (
  teamId: string,
  invitationToken: string
): Promise<string> => {
  const res = await (
    await getApiClient()
  ).delete<{ result: string }>(
    `/authentication/teams/${teamId}/invite/persistent`,
    {
      params: { invitationToken },
    }
  );
  return res.data.result;
};

export const getRealms = async (
  skip: number,
  limit: number,
  params?: {
    sort?: string;
    search?: string;
  }
): Promise<{ realms: Realm[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/realms`, {
    params: { skip, limit, ...params },
  });
  return res.data;
};

export const getRealm = async (teamId: string): Promise<Realm> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/realms/${teamId}`);
  return res.data;
};

export const promoteTeamToRealm = async (
  teamId: string,
  body: PromoteRealmBody
): Promise<ActionResult<Realm>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<Realm>(`/authentication/teams/${teamId}/realm`, body);
    return res.data;
  });

export const updateRealm = async (
  teamId: string,
  body: UpdateRealmBody
): Promise<ActionResult<Realm>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch<Realm>(`/authentication/teams/${teamId}/realm`, body);
    return res.data;
  });

/**
 * Demotes a realm back to a regular team. Without `force` the backend refuses with
 * `conduitCode: 'REALM_HAS_HOME_USERS'` while home users exist; callers key on that
 * code (HTTP 412 is shared with `REALMS_DISABLED`) to offer the force path.
 */
export const demoteRealm = async (
  teamId: string,
  force?: boolean
): Promise<ActionResult<DemoteRealmResponse>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).delete<DemoteRealmResponse>(`/authentication/teams/${teamId}/realm`, {
      params: force ? { force: true } : undefined,
    });
    return res.data;
  });

export const getRealmMembers = async (
  teamId: string,
  type: RealmMembershipType | undefined,
  skip: number,
  limit: number,
  params?: {
    sort?: string;
    search?: string;
  }
): Promise<{ members: TeamUser[]; count: number }> => {
  const res = await (
    await getApiClient()
  ).get(`/authentication/realms/${teamId}/members`, {
    params: { skip, limit, ...(type ? { type } : {}), ...params },
  });
  return res.data;
};

/** Returns an `ActionResult`: branch on `result.code` (e.g. `GUESTS_NOT_ALLOWED`). */
export const addRealmGuests = async (
  teamId: string,
  userIds: string[]
): Promise<ActionResult<{ added: number }>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<{ added: number }>(`/authentication/realms/${teamId}/guests`, {
      userIds,
    });
    return res.data;
  });

/** Returns an `ActionResult`: branch on `result.code` (e.g. `HOME_USER_REMOVAL`). */
export const removeRealmGuest = async (
  teamId: string,
  userId: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).delete<string>(`/authentication/realms/${teamId}/guests/${userId}`);
    return res.data;
  });

/**
 * Returns an `ActionResult`: branch on `result.code` (e.g. `REALM_NOT_FOUND`, `GUESTS_NOT_ALLOWED`).
 * `null` moves the user to global; the backend's param parser rejects JSON null for
 * string params, so it travels as an empty string.
 */
/** Home realm and every realm the user is linked into. Branch on `result.code`. */
export const getUserRealms = async (
  userId: string
): Promise<ActionResult<UserRealms>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get<UserRealms>(`/authentication/users/${userId}/realms`);
    return res.data;
  });

export const setUserHomeRealm = async (
  userId: string,
  realmTeamId: string | null,
  force?: boolean
): Promise<ActionResult<User>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post<User>(`/authentication/users/${userId}/home-realm`, {
      realmTeamId: realmTeamId ?? '',
      ...(force ? { force } : {}),
    });
    return res.data;
  });
