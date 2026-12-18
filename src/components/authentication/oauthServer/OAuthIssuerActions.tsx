'use client';
import { useState } from 'react';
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
import { ErrorPre } from '@/components/ui/error-pre';
import { toast } from '@/lib/hooks/use-toast';
import {
  resetOAuthIssuer,
  rotateOidcSigningKeys,
} from '@/lib/api/authentication/oauth';

type Confirm = 'reset' | 'rotate' | 'force';

const DESTRUCTIVE =
  'bg-destructive text-destructive-foreground hover:bg-destructive/90';

const plural = (count: number) =>
  `${count} ${count === 1 ? 'grant' : 'grants'}`;

/**
 * Maintenance of an issuer: reset it after a wrong hostUrl (needs an issuer), and (global
 * only, the keyset is shared by every issuer) rotate the OIDC signing keys.
 */
export function OAuthIssuerActions({
  realm,
  hasIssuer,
  onIssuerReset,
}: Readonly<{
  realm: string | null;
  hasIssuer: boolean;
  onIssuerReset: () => void | Promise<void>;
}>) {
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (title: string, message: string) =>
    toast({
      title,
      description: <ErrorPre>{message}</ErrorPre>,
      variant: 'destructive',
    });

  const reset = async () => {
    setBusy(true);
    try {
      const result = await resetOAuthIssuer(realm);
      if (!result.ok) {
        fail('Failed to reset the issuer', result.message);
        return;
      }
      const { issuer, previousIssuer, revokedGrants } = result.data;
      toast({
        title: 'Issuer reset',
        description:
          issuer === previousIssuer
            ? `The issuer is unchanged. ${plural(revokedGrants)} revoked.`
            : `New issuer ${issuer}. ${plural(revokedGrants)} revoked.`,
      });
      try {
        await onIssuerReset();
      } catch {
        toast({
          title:
            'Issuer reset, but the settings could not be reloaded. Reload the page.',
          variant: 'destructive',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const rotate = async (force: boolean) => {
    setBusy(true);
    try {
      const result = await rotateOidcSigningKeys(force);
      if (result.ok) {
        toast({
          title: 'OIDC signing keys rotated',
          description: `New key ${result.data.kid}. The previous key stays published while issued tokens expire.`,
        });
      } else if (result.code === 'PREVIOUS_SIGNING_KEY_ACTIVE') {
        setConfirm('force');
      } else if (result.code === 'OAUTH_SERVER_NOT_APPLICABLE') {
        toast({
          title: 'No signing keys yet. Enable an OAuth server first.',
          variant: 'destructive',
        });
      } else {
        fail('Failed to rotate the OIDC signing keys', result.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const run = () => {
    if (confirm === 'reset') return void reset();
    void rotate(confirm === 'force');
  };

  return (
    <div className="flex flex-row flex-wrap gap-2">
      {hasIssuer && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => setConfirm('reset')}
        >
          Reset issuer
        </Button>
      )}
      {realm === null && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => setConfirm('rotate')}
        >
          Rotate OIDC signing keys
        </Button>
      )}
      <AlertDialog
        open={confirm !== null}
        onOpenChange={open => !open && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === 'reset' && 'Reset the issuer?'}
              {confirm === 'rotate' && 'Rotate the OIDC signing keys?'}
              {confirm === 'force' && 'Rotate again?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === 'reset' &&
                `${
                  realm === null
                    ? 'The issuer is recomputed from the current router host URL.'
                    : 'The issuer is recomputed from the router host URL and the realm slug.'
                } If it changes, every relying party must be reconfigured. All grants are revoked even if the host URL has not changed, so users have to sign in again.`}
              {confirm === 'rotate' &&
                'A new signing key replaces the current one. The current key stays published while issued tokens expire. These keys are shared by the global issuer and every realm issuer.'}
              {confirm === 'force' &&
                'The previous signing key is still published. Rotating again retires it now, and tokens signed with it stop validating.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={confirm === 'rotate' ? undefined : DESTRUCTIVE}
              onClick={run}
            >
              {confirm === 'reset' && 'Reset issuer'}
              {confirm === 'rotate' && 'Rotate'}
              {confirm === 'force' && 'Rotate anyway'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
