import { useCallback, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  applyUserListPatch,
  type UserListPatch,
} from '@/lib/authentication/userListParams';
import type { UserAdminCapabilities } from '@/lib/authentication/userCapabilities';

/**
 * Writes changes of the user list to the URL. `useSearchParams` keeps the old value until the new
 * list has loaded, so a change builds on the last requested parameters, not on the rendered ones.
 */
export function useUserListPatch(capabilities: UserAdminCapabilities) {
  const router = useRouter();
  const pathname = usePathname();
  const current = useSearchParams().toString();
  const requested = useRef<string[]>([]);

  useEffect(() => {
    // An unknown value comes from elsewhere, such as the back button, and replaces the requests.
    const index = requested.current.lastIndexOf(current);
    requested.current = index < 0 ? [] : requested.current.slice(index + 1);
  }, [current]);

  const patchList = useCallback(
    (patch: UserListPatch) => {
      const params = applyUserListPatch(
        new URLSearchParams(requested.current.at(-1) ?? current),
        patch,
        capabilities
      ).toString();
      requested.current =
        params === current ? [] : [...requested.current, params];
      router.replace(`${pathname}?${params}`);
    },
    [capabilities, current, pathname, router]
  );
  const isPending = useCallback(() => requested.current.length > 0, []);

  return { patchList, isPending };
}
