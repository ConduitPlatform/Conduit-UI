'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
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
import { unwrapActionResult } from '@/lib/api/action-result';
import {
  createOAuthClient,
  deleteOAuthClient,
  getOAuthClients,
  rotateOAuthClientSecret,
  updateOAuthClient,
} from '@/lib/api/authentication/oauth';
import {
  buildOAuthClientInput,
  type OAuthClientFormValues,
} from '@/lib/authentication/oauthServer';
import { useSettingsSave } from '@/lib/hooks/use-settings-save';
import type { OAuthClient, OAuthServerScope } from '@/lib/models/OAuth';
import { OAuthClientDialog } from '@/components/authentication/oauthServer/OAuthClientDialog';
import {
  OAuthSecretDialog,
  type RevealedOAuthSecret,
} from '@/components/authentication/oauthServer/OAuthSecretDialog';

type Confirm = { kind: 'delete' | 'rotate'; client: OAuthClient };

function CopyClientId({ clientId }: Readonly<{ clientId: string }>) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-1">
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
        {clientId}
      </code>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        aria-label={`Copy client id ${clientId}`}
        onClick={() => {
          navigator.clipboard
            .writeText(clientId)
            .then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            })
            .catch(() => {
              // Clipboard access can be denied; nothing useful to show.
            });
        }}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

/** Applications of one issuer: `realm` is a realm team id, or `null` for the global one. */
export function OAuthClientsTable({
  realm,
  availableScopes,
}: Readonly<{
  realm: string | null;
  availableScopes: readonly OAuthServerScope[];
}>) {
  const { save, isSaving } = useSettingsSave('OAuth application');
  const [clients, setClients] = useState<OAuthClient[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ client: OAuthClient | null } | null>(
    null
  );
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [secret, setSecret] = useState<RevealedOAuthSecret | null>(null);

  const load = useCallback(async () => {
    try {
      const result = unwrapActionResult(await getOAuthClients(realm));
      setClients(result.clients);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    }
  }, [realm]);

  useEffect(() => {
    void load();
  }, [load]);

  const replace = (next: OAuthClient) =>
    setClients(current =>
      (current ?? []).map(item => (item._id === next._id ? next : item))
    );

  const submit = async (values: OAuthClientFormValues) => {
    const editing = dialog?.client ?? null;
    const body = buildOAuthClientInput(values);
    if (editing) {
      const result = await save({
        successMessage: 'Application saved',
        action: async () =>
          unwrapActionResult(await updateOAuthClient(realm, editing._id, body)),
      });
      if (result.ok) {
        replace(result.result);
        setDialog(null);
      }
      return;
    }
    const result = await save({
      successMessage: 'Application created',
      action: async () =>
        unwrapActionResult(await createOAuthClient(realm, body)),
    });
    if (result.ok) {
      const { client, clientSecret } = result.result;
      setClients(current => [...(current ?? []), client]);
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
    const result = await save({
      successMessage: client.disabled
        ? 'Application enabled'
        : 'Application disabled',
      action: async () =>
        unwrapActionResult(
          await updateOAuthClient(realm, client._id, {
            disabled: !client.disabled,
          })
        ),
    });
    if (result.ok) replace(result.result);
  };

  const runConfirmed = async ({ kind, client }: Confirm) => {
    if (kind === 'delete') {
      const result = await save({
        successMessage: 'Application deleted',
        action: async () =>
          unwrapActionResult(await deleteOAuthClient(realm, client._id)),
      });
      if (result.ok) {
        setClients(current =>
          (current ?? []).filter(item => item._id !== client._id)
        );
      }
      return;
    }
    const result = await save({
      successMessage: 'Secret rotated',
      action: async () =>
        unwrapActionResult(await rotateOAuthClientSecret(realm, client._id)),
    });
    if (result.ok) {
      setSecret({
        name: client.name,
        clientId: client.clientId,
        clientSecret: result.result.clientSecret,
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
          disabled={isSaving}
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
                      disabled={isSaving}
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
                        disabled={isSaving}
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
                      disabled={isSaving}
                      onClick={() => void toggleDisabled(client)}
                    >
                      <Power className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${client.name}`}
                      disabled={isSaving}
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
      <OAuthClientDialog
        open={dialog !== null}
        client={dialog?.client ?? null}
        availableScopes={availableScopes}
        saving={isSaving}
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
