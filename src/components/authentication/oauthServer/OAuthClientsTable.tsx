'use client';
import { useEffect, useState } from 'react';
import { KeyRound, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CopyButton } from '@/components/ui/copy-button';
import { ErrorPre } from '@/components/ui/error-pre';
import { toast } from '@/lib/hooks/use-toast';
import type { ActionResult } from '@/lib/api/action-result';
import {
  createOAuthClient,
  deleteOAuthClient,
  getOAuthClients,
  rotateOAuthClientSecret,
  updateOAuthClient,
} from '@/lib/api/authentication/oauth';
import {
  buildOAuthClientInput,
  buildOAuthClientPatch,
  type OAuthClientFormValues,
} from '@/lib/authentication/oauthServer';
import type { OAuthClient, OAuthServerScope } from '@/lib/models/OAuth';
import { OAuthClientDialog } from '@/components/authentication/oauthServer/OAuthClientDialog';
import {
  OAuthSecretDialog,
  type RevealedOAuthSecret,
} from '@/components/authentication/oauthServer/OAuthSecretDialog';

type Confirm = { kind: 'delete' | 'rotate'; client: OAuthClient };

function CopyClientId({ clientId }: Readonly<{ clientId: string }>) {
  return (
    <div className="flex items-center gap-1">
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
        {clientId}
      </code>
      <CopyButton value={clientId} label={`Copy client id ${clientId}`} />
    </div>
  );
}

/** Applications of one issuer: `realm` is a realm team id, or `null` for the global one. */
export function OAuthClientsTable({
  realm,
  availableScopes,
  onCountChange,
}: Readonly<{
  realm: string | null;
  availableScopes: readonly OAuthServerScope[];
  /** Reports how many applications the issuer has once they are loaded. */
  onCountChange?: (count: number) => void;
}>) {
  const [busy, setBusy] = useState(false);
  const [clients, setClients] = useState<OAuthClient[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ client: OAuthClient | null } | null>(
    null
  );
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [secret, setSecret] = useState<RevealedOAuthSecret | null>(null);

  useEffect(() => {
    let cancelled = false;
    setClients(null);
    setLoadError(null);
    void getOAuthClients(realm).then(result => {
      if (cancelled) return;
      if (result.ok) {
        setClients(result.data.clients);
        setTotal(result.data.count);
      } else {
        setLoadError(result.message);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [realm]);

  useEffect(() => {
    if (clients) onCountChange?.(clients.length);
  }, [clients, onCountChange]);

  const replace = (next: OAuthClient) =>
    setClients(current =>
      (current ?? []).map(item => (item._id === next._id ? next : item))
    );

  /** Runs one request with a busy state and a toast; `null` when it failed. */
  const run = async <T,>(
    failure: string,
    success: string,
    action: () => Promise<ActionResult<T>>
  ): Promise<{ data: T } | null> => {
    setBusy(true);
    try {
      const result = await action();
      if (!result.ok) {
        toast({
          title: failure,
          description: <ErrorPre>{result.message}</ErrorPre>,
          variant: 'destructive',
        });
        return null;
      }
      toast({ title: success });
      return { data: result.data };
    } finally {
      setBusy(false);
    }
  };

  const submit = async (values: OAuthClientFormValues) => {
    const editing = dialog?.client ?? null;
    if (editing) {
      const patch = buildOAuthClientPatch(values, editing);
      if (Object.keys(patch).length === 0) {
        setDialog(null);
        return;
      }
      const saved = await run(
        'Failed to save application',
        'Application saved',
        () => updateOAuthClient(realm, editing._id, patch)
      );
      if (saved) {
        replace(saved.data);
        setDialog(null);
      }
      return;
    }
    const created = await run(
      'Failed to create application',
      'Application created',
      () => createOAuthClient(realm, buildOAuthClientInput(values))
    );
    if (created) {
      const { client, clientSecret } = created.data;
      setClients(current => [...(current ?? []), client]);
      setTotal(count => count + 1);
      setDialog(null);
      setSecret({
        name: client.name,
        clientId: client.clientId,
        clientSecret,
        rotated: false,
      });
    }
  };

  const toggleDisabled = async (client: OAuthClient) => {
    const updated = await run(
      `Failed to ${client.disabled ? 'enable' : 'disable'} application`,
      client.disabled ? 'Application enabled' : 'Application disabled',
      () => updateOAuthClient(realm, client._id, { disabled: !client.disabled })
    );
    if (updated) replace(updated.data);
  };

  const runConfirmed = async ({ kind, client }: Confirm) => {
    if (kind === 'delete') {
      const deleted = await run(
        'Failed to delete application',
        'Application deleted',
        () => deleteOAuthClient(realm, client._id)
      );
      if (deleted) {
        setClients(current =>
          (current ?? []).filter(item => item._id !== client._id)
        );
        setTotal(count => count - 1);
      }
      return;
    }
    const rotated = await run('Failed to rotate secret', 'Secret rotated', () =>
      rotateOAuthClientSecret(realm, client._id)
    );
    if (rotated) {
      replace(rotated.data.client);
      setSecret({
        name: client.name,
        clientId: client.clientId,
        clientSecret: rotated.data.clientSecret,
        rotated: true,
      });
    }
  };

  return (
    <section
      className="flex flex-col gap-3"
      aria-labelledby={`oauth-apps-${realm ?? 'global'}`}
    >
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h3
            id={`oauth-apps-${realm ?? 'global'}`}
            className="text-sm font-medium"
          >
            OAuth applications
          </h3>
          <p className="text-xs text-muted-foreground">
            Applications that sign users in through this issuer.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => setDialog({ client: null })}
        >
          <Plus className="mr-1 h-4 w-4" />
          Create application
        </Button>
      </div>
      {loadError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load applications: {loadError}
        </p>
      )}
      {!clients && !loadError && (
        <p className="text-sm text-muted-foreground">Loading applications...</p>
      )}
      {clients && clients.length === 0 && (
        <p className="text-sm text-muted-foreground">No applications yet.</p>
      )}
      {clients && clients.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Client id</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Redirect URIs</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map(client => (
              <TableRow key={client._id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {client.name}
                    {client.firstParty && (
                      <Badge variant="secondary">First-party</Badge>
                    )}
                    {client.type === 'confidential' &&
                      client.requirePkce === false && (
                        <Badge variant="outline">PKCE off</Badge>
                      )}
                  </div>
                </TableCell>
                <TableCell>
                  <CopyClientId clientId={client.clientId} />
                </TableCell>
                <TableCell className="capitalize">{client.type}</TableCell>
                <TableCell>{client.redirectUris.length}</TableCell>
                <TableCell>
                  {client.disabled ? (
                    <Badge variant="destructive">Disabled</Badge>
                  ) : (
                    <Badge variant="outline">Active</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${client.name}`}
                      disabled={busy}
                      onClick={() => setDialog({ client })}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {client.type === 'confidential' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Rotate secret of ${client.name}`}
                        disabled={busy}
                        onClick={() => setConfirm({ kind: 'rotate', client })}
                      >
                        <KeyRound className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`${client.disabled ? 'Enable' : 'Disable'} ${client.name}`}
                      disabled={busy}
                      onClick={() => void toggleDisabled(client)}
                    >
                      <Power className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${client.name}`}
                      disabled={busy}
                      onClick={() => setConfirm({ kind: 'delete', client })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {clients && total > clients.length && (
        <p className="text-xs text-muted-foreground">
          Showing {clients.length} of {total} applications.
        </p>
      )}
      <OAuthClientDialog
        open={dialog !== null}
        client={dialog?.client ?? null}
        availableScopes={availableScopes}
        saving={busy}
        onSubmit={values => void submit(values)}
        onClose={() => setDialog(null)}
      />
      <AlertDialog
        open={confirm !== null}
        onOpenChange={open => !open && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === 'delete'
                ? `Delete ${confirm.client.name}?`
                : `Rotate the secret of ${confirm?.client.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === 'delete'
                ? 'Users can no longer sign in through this application and its tokens stop working. This cannot be undone.'
                : 'The current secret stops working immediately. The new secret is shown once.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={
                confirm?.kind === 'delete'
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                  : undefined
              }
              onClick={() => confirm && void runConfirmed(confirm)}
            >
              {confirm?.kind === 'delete' ? 'Delete' : 'Rotate'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <OAuthSecretDialog secret={secret} onClose={() => setSecret(null)} />
    </section>
  );
}
