import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Form } from '@/components/ui/form';
import { SettingsForm } from '@/components/email/settings/settingsForm';
import type { EmailSettings, TransportProviders } from '@/lib/models/email';

function emailSettings(transport: TransportProviders): EmailSettings {
  return {
    active: true,
    sendingDomain: 'example.com',
    transport,
    transportSettings: {
      mailgun: { apiKey: '', host: '' },
      smtp: {
        port: 587,
        host: '',
        secure: false,
        ignoreTls: false,
        auth: { username: '', password: '', method: '' },
      },
      mandrill: { apiKey: '' },
      sendgrid: { apiKey: '', residency: '' },
      mailersend: { host: '', port: 587, apiKey: '' },
      amazonSes: { region: '', accessKeyId: '', secretAccessKey: '' },
      mailkube: { apiKey: '' },
    },
    storeEmails: {
      enabled: false,
      storage: { enabled: false, container: '', folder: '' },
      cleanupSettings: { enabled: false, repeat: 0, limit: 0 },
    },
  };
}

let latestValues: EmailSettings | undefined;

function Harness({ transport }: { transport: TransportProviders }) {
  const data = emailSettings(transport);
  const form = useForm<EmailSettings>({ defaultValues: data });
  latestValues = form.watch();
  return (
    <Form {...form}>
      <SettingsForm edit setEdit={vi.fn()} data={data} />
    </Form>
  );
}

afterEach(() => {
  cleanup();
  latestValues = undefined;
});

describe('email settings form', () => {
  it('binds the Mailkube API key field when Mailkube is selected', () => {
    render(<Harness transport="mailkube" />);
    const field = screen.getByTitle('API KEY');
    expect(field).toHaveAttribute('type', 'password');

    fireEvent.change(field, { target: { value: 'mk_test' } });

    expect(latestValues?.transportSettings.mailkube?.apiKey).toBe('mk_test');
  });

  it('leaves the Mailkube key alone under another transport', () => {
    render(<Harness transport="mandrill" />);

    fireEvent.change(screen.getByTitle('API KEY'), {
      target: { value: 'md_test' },
    });

    expect(latestValues?.transportSettings.mandrill.apiKey).toBe('md_test');
    expect(latestValues?.transportSettings.mailkube?.apiKey).toBe('');
  });
});
