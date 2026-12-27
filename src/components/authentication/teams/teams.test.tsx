import '@testing-library/jest-dom/vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ getTeams: vi.fn() }));
vi.mock('@/lib/api/authentication', () => api);
vi.mock('next/navigation', () => ({
  usePathname: () => '/authentication/teams',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/components/authentication/teams/TeamActionsProvider', () => ({
  useTeamActions: () => ({ openTeamAdd: vi.fn(), openSubTeamAdd: vi.fn() }),
}));
vi.mock('@/components/authentication/teams/addTeamSheet/addTeamSheet', () => ({
  AddTeamSheet: () => null,
}));

import TeamsTable from '@/components/authentication/teams/teams';

describe('TeamsTable', () => {
  afterEach(cleanup);

  it('does not send empty sort and parentTeam values', async () => {
    api.getTeams.mockResolvedValue({ teams: [], count: 0 });
    render(<TeamsTable data={[]} count={0} />);

    await waitFor(() => expect(api.getTeams).toHaveBeenCalled());
    const params = api.getTeams.mock.calls[0][2];
    expect(params.sort).toBeUndefined();
    expect(params.parentTeam).toBeUndefined();
  });
});
