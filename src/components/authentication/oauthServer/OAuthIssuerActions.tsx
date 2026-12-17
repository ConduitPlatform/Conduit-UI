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

/**
 * Maintenance of an issuer: reset it after a wrong hostUrl, and (global only, the keyset is
 * shared by every issuer) rotate the signing keys.
 */
export function OAuthIssuerActions({
  realm,
  onIssuerReset,
}: Readonly<{
  realm: string | null;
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
      if (!result.ok) return fail('Failed to reset the issuer', result.message);
      const { revokedGrants } = result.data;
      toast({
        title: 'Issuer reset',
        description: `${revokedGrants} ${revokedGrants === 1 ? 'grant' : 'grants'} revoked.`,
      });
      await onIssuerReset();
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
          title: 'Signing keys rotated',
          description: `New key ${result.data.kid}. The previous key stays published while issued tokens expire.`,
        });
      } else if (result.code === 'PREVIOUS_SIGNING_KEY_ACTIVE') {
        setConfirm('force');
      } else {
        fail('Failed to rotate the signing keys', result.message);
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => setConfirm('reset')}
      >
        Reset issuer
      </Button>
      {realm === null && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => setConfirm('rotate')}
        >
          Rotate signing keys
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
              {confirm === 'rotate' && 'Rotate the signing keys?'}
              {confirm === 'force' && 'Rotate again?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === 'reset' &&
                'The issuer is recomputed from the current router host URL. Every relying party must be reconfigured with the new issuer, and all grants are revoked, so users have to sign in again.'}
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
