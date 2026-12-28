import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
const post = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api', () => ({ getApiClient: async () => ({ post }) }));
vi.mock('@/lib/api/modules/afterPatchServing', () => ({
  afterPatchServing: vi.fn(),
}));
const toast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/hooks/use-toast', () => ({ useToast: () => ({ toast }) }));

import { AxiosError, type AxiosResponse } from 'axios';
import { sendEmail } from '@/lib/api/email';
import { SendEmailForm } from '@/components/email/send/form';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function send() {
  const { container } = render(
    <SendEmailForm templates={{ templateDocuments: [], count: 0 }} embedded />
  );
  const input = (name: string) =>
    container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  fireEvent.change(input('sender'), { target: { value: 'a@acme.test' } });
  fireEvent.change(input('email'), { target: { value: 'b@acme.test' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send Email' }));
}

const failure = () =>
  new AxiosError('Request failed', undefined, undefined, undefined, {
    status: 500,
    data: { message: 'connect ECONNREFUSED 10.0.0.1:587' },
  } as AxiosResponse);

it('shows why the email was not sent and stays on the form', async () => {
  post.mockRejectedValue(failure());
  send();
  await vi.waitFor(() =>
    expect(toast).toHaveBeenCalledWith({
      title: 'Email',
      description: 'connect ECONNREFUSED 10.0.0.1:587',
    })
  );
  expect(push).not.toHaveBeenCalled();
});

it('returns the reason, because Next.js hides thrown messages in production', async () => {
  post.mockRejectedValue(failure());
  await expect(
    sendEmail({ email: 'b@acme.test', sender: 'a@acme.test' } as never)
  ).resolves.toMatchObject({
    ok: false,
    message: 'connect ECONNREFUSED 10.0.0.1:587',
  });
});

it('opens the logs after the email was sent', async () => {
  post.mockResolvedValue({ data: {} });
  send();
  await vi.waitFor(() =>
    expect(push).toHaveBeenCalledWith('/communications/logs?tab=email')
  );
  expect(toast).not.toHaveBeenCalled();
});
