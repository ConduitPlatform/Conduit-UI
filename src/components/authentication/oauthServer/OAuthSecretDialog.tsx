'use client';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CopyableValue } from '@/components/authentication/oauthServer/CopyableValue';

export type RevealedOAuthSecret = {
  name: string;
  clientId: string;
  /** Public clients get no secret. */
  clientSecret?: string;
  rotated: boolean;
};

/** One-time reveal of a client secret, in the style of the security clients dialog. */
export function OAuthSecretDialog({
  secret,
  onClose,
}: Readonly<{ secret: RevealedOAuthSecret | null; onClose: () => void }>) {
  return (
    <Dialog open={secret != null} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {secret?.rotated ? 'Secret rotated' : 'Application created'}
          </DialogTitle>
          <DialogDescription>
            {secret?.clientSecret ? (
              <>
                Copy the secret for <strong>{secret.name}</strong> before you
                close this dialog.
              </>
            ) : (
              <>
                <strong>{secret?.name}</strong> is a public client and has no
                secret.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {secret?.clientSecret && (
            <div className="flex items-center gap-2 rounded-lg border border-callout-warning bg-callout-warning-muted p-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-callout-warning-foreground" />
              <p className="text-sm text-callout-warning-foreground">
                Copy this secret now. You won&apos;t see this again.
              </p>
            </div>
          )}
          {secret && (
            <CopyableValue label="Client id" value={secret.clientId} />
          )}
          {secret?.clientSecret && (
            <CopyableValue label="Client secret" value={secret.clientSecret} />
          )}
        </div>
        <DialogFooter>
          <Button type="button" onClick={onClose}>
            {secret?.clientSecret ? "I've copied it" : 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
