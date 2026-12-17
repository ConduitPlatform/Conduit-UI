'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ErrorPre } from '@/components/ui/error-pre';
import { toast } from '@/lib/hooks/use-toast';
import { deleteOAuthConnection } from '@/lib/api/authentication/oauth';
import { formatRealmStrategyCount, plural } from '@/lib/authentication/realms';
import { ConnectionSheet } from '@/components/authentication/connections/ConnectionSheet';
import type { OAuthConnection } from '@/lib/models/OAuth';

/** Conduit OAuth: logging in through other Conduit deployments. */
export function ConnectionsSection({
  connections,
  count = connections.length,
  loadError,
  realmCounts,
  realmCountsCapped = false,
  hostUrl,
  reservedSlugs,
}: Readonly<{
  connections: OAuthConnection[];
  /** Total on the backend, when more than `connections` were loaded. */
  count?: number;
  /** Set when the list could not be loaded. */
  loadError?: string;
  /** Realms allowing each connection id; omit when realms are not enabled. */
  realmCounts?: Record<string, number>;
  realmCountsCapped?: boolean;
  hostUrl?: string;
  reservedSlugs: readonly string[];
}>) {
  const router = useRouter();
  const [sheet, setSheet] = useState<{ connection?: OAuthConnection }>();
  const [deleting, setDeleting] = useState<OAuthConnection>();

  const remove = async (connection: OAuthConnection) => {
    const result = await deleteOAuthConnection(connection._id);
    if (!result.ok) {
      toast({
        title: 'Failed to delete connection',
        description: <ErrorPre>{result.message}</ErrorPre>,
        variant: 'destructive',
      });
      return;
    }
    toast({ title: 'Connection deleted' });
    router.refresh();
  };

  return (
    <section className="flex flex-col gap-3 border-t py-5">
      <div className="flex flex-row items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold">Conduit OAuth</h2>
          <p className="text-sm text-muted-foreground">
            Sign in with accounts from other Conduit deployments. Realms opt in
            to the connections they allow.
          </p>
        </div>
        <Button onClick={() => setSheet({})}>Add connection</Button>
      </div>
      {loadError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load connections: {loadError}
        </p>
      )}
      {connections.length === 0 ? (
        !loadError && (
          <p className="text-sm text-muted-foreground">No connections yet.</p>
        )
      ) : (
        <div className="grid grid-cols-6 gap-3">
          {connections.map(connection => (
            <Card key={connection._id} className="col-span-2 px-0">
              <CardHeader>
                <CardTitle className="flex flex-row items-center justify-between gap-2">
                  <p className="truncate">{connection.displayName}</p>
                  <Badge variant={connection.enabled ? 'default' : 'secondary'}>
                    {connection.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </CardTitle>
                <CardDescription className="break-all">
                  {connection.issuerUrl}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-row items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {realmCounts
                    ? `Allowed by ${formatRealmStrategyCount(
                        realmCounts[connection._id] ?? 0,
                        realmCountsCapped
                      )}`
                    : null}
                </p>
                <div className="flex flex-row gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setSheet({ connection })}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    aria-label={`Delete ${connection.displayName}`}
                    onClick={() => setDeleting(connection)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {count > connections.length && (
        <p className="text-xs text-muted-foreground">
          Showing {connections.length} of {count} connections.
        </p>
      )}
      {sheet && (
        <ConnectionSheet
          key={sheet.connection?._id ?? 'new'}
          connection={sheet.connection}
          open
          onOpenChange={open => !open && setSheet(undefined)}
          hostUrl={hostUrl}
          reservedSlugs={reservedSlugs}
        />
      )}
      <AlertDialog
        open={deleting !== undefined}
        onOpenChange={open => !open && setDeleting(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.displayName}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && deleteWarning(deleting, realmCounts)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleting && void remove(deleting)}
            >
              Delete connection
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function deleteWarning(
  connection: OAuthConnection,
  realmCounts?: Record<string, number>
): string {
  const { linkedUsers } = connection;
  const realms = realmCounts?.[connection._id] ?? 0;
  return [
    linkedUsers !== undefined &&
      `${plural(linkedUsers, 'user is', 'users are')} linked to this connection and will no longer be able to sign in with it.`,
    realmCounts &&
      `${plural(realms, 'realm allows', 'realms allow')} it and will stop offering it.`,
    'This cannot be undone.',
  ]
    .filter(Boolean)
    .join(' ');
}
