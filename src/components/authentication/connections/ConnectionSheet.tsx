'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { CopyButton } from '@/components/ui/copy-button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { UrlTagInput } from '@/components/ui/form-inputs/TagInputField';
import { ErrorPre } from '@/components/ui/error-pre';
import { RealmSwitchRow } from '@/components/authentication/teams/manageTeam/realm/RealmSwitchRow';
import { toast } from '@/lib/hooks/use-toast';
import { rhfZodResolver } from '@/lib/zod-form';
import {
  createOAuthConnection,
  discoverOAuthIssuer,
  updateOAuthConnection,
} from '@/lib/api/authentication/oauth';
import {
  connectionFormSchema,
  connectionInputFromForm,
  connectionToFormValues,
  connectionUpdateFromForm,
  expectedCallbackUrl,
  type ConnectionFormValues,
} from '@/lib/authentication/oauthConnections';
import { plural, suggestRealmSlug } from '@/lib/authentication/realms';
import type { OAuthConnection, OAuthDiscoveryResult } from '@/lib/models/OAuth';

type Discovery =
  | { status: 'ok'; result: OAuthDiscoveryResult }
  | { status: 'error'; message: string };

export function ConnectionSheet({
  connection,
  open,
  onOpenChange,
  hostUrl,
  reservedSlugs,
}: Readonly<{
  /** Absent: create. */
  connection?: OAuthConnection;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The Conduit host URL, when known: used to preview the callback URL. */
  hostUrl?: string;
  reservedSlugs: readonly string[];
}>) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [discovery, setDiscovery] = useState<Discovery>();
  const [slugEdited, setSlugEdited] = useState(false);
  const isEdit = connection !== undefined;

  const schema = useMemo(
    () => connectionFormSchema(reservedSlugs, isEdit),
    [reservedSlugs, isEdit]
  );
  const form = useForm<ConnectionFormValues>({
    resolver: rhfZodResolver(schema),
    mode: 'onChange',
    defaultValues: connectionToFormValues(connection),
  });
  const { control, watch, setValue, handleSubmit, formState } = form;
  const slug = watch('slug');
  const issuerUrl = watch('issuerUrl');
  const issuerLocked = (connection?.linkedUsers ?? 0) > 0;
  const callbackUrl =
    connection?.callbackUrl ?? expectedCallbackUrl(hostUrl, slug);

  const discover = async () => {
    setDiscovering(true);
    try {
      const result = await discoverOAuthIssuer(form.getValues('issuerUrl'));
      setDiscovery(
        result.ok
          ? { status: 'ok', result: result.data }
          : { status: 'error', message: result.message }
      );
    } finally {
      setDiscovering(false);
    }
  };

  const useDiscoveredIssuer = (issuer: string) =>
    setValue('issuerUrl', issuer, { shouldValidate: true, shouldDirty: true });

  const onSubmit = async (values: ConnectionFormValues) => {
    setPending(true);
    try {
      const result = connection
        ? await updateOAuthConnection(
            connection._id,
            connectionUpdateFromForm(values, connection)
          )
        : await createOAuthConnection(connectionInputFromForm(values));
      if (!result.ok) {
        if (result.code === 'OAUTH_CONNECTION_SLUG_TAKEN') {
          form.setError('slug', {
            type: 'server',
            message: 'This slug is already taken.',
          });
        } else {
          toast({
            title: 'Failed to save connection',
            description: <ErrorPre>{result.message}</ErrorPre>,
            variant: 'destructive',
          });
        }
        return;
      }
      toast({ title: isEdit ? 'Connection saved' : 'Connection added' });
      onOpenChange(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-md">
        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <SheetHeader>
              <SheetTitle>
                {isEdit ? 'Edit Conduit connection' : 'Add Conduit connection'}
              </SheetTitle>
              <SheetDescription>
                Let people sign in with an account from another Conduit
                deployment. Realms opt in to the connections they allow.
              </SheetDescription>
            </SheetHeader>

            <FormField
              control={control}
              name="displayName"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Display name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Acme SSO"
                      autoComplete="off"
                      onChange={e => {
                        field.onChange(e);
                        if (!isEdit && !slugEdited) {
                          setValue('slug', suggestRealmSlug(e.target.value), {
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="slug"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      className="font-mono"
                      placeholder="acme-sso"
                      autoComplete="off"
                      disabled={isEdit}
                      onChange={e => {
                        setSlugEdited(true);
                        field.onChange(e);
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    {isEdit
                      ? 'The slug cannot be changed after creation.'
                      : 'Part of the callback URL. Lowercase letters, digits and hyphens.'}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="issuerUrl"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Issuer URL</FormLabel>
                  <div className="flex flex-row gap-2">
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="https://auth.example.com/hook/authentication/oidc/acme"
                        autoComplete="off"
                        disabled={issuerLocked}
                        onChange={e => {
                          field.onChange(e);
                          setDiscovery(undefined);
                        }}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={
                        issuerLocked ||
                        discovering ||
                        !field.value ||
                        !!formState.errors.issuerUrl
                      }
                      onClick={discover}
                    >
                      Discover
                    </Button>
                  </div>
                  <FormDescription>
                    {issuerLocked
                      ? `The issuer URL is locked: ${plural(connection?.linkedUsers ?? 0, 'user is', 'users are')} linked to this connection.`
                      : '<host>/hook/authentication/oidc/<realm>, or <host>/hook/authentication/oidc for the global issuer.'}
                  </FormDescription>
                  <FormMessage />
                  <DiscoveryResult
                    discovery={discovery}
                    typedIssuer={issuerUrl}
                    onUseIssuer={useDiscoveredIssuer}
                  />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="clientId"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Client id</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="off" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="clientSecret"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Client secret</FormLabel>
                  <FormControl>
                    <PasswordInput
                      {...field}
                      autoComplete="new-password"
                      placeholder={
                        connection?.hasClientSecret ? '••••••••' : undefined
                      }
                    />
                  </FormControl>
                  <FormDescription data-testid="client-secret-state">
                    {connection?.hasClientSecret
                      ? 'A secret is set. Leave blank to keep it.'
                      : 'Required.'}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <UrlTagInput
              name="scopes"
              label="Scopes"
              placeholder="Type a scope and press Enter..."
            />

            <Controller
              control={control}
              name="trustEmail"
              render={({ field }) => (
                <RealmSwitchRow
                  id="connection-trust-email"
                  label="Trust email"
                  description="Treat the email address from this provider as proven."
                  checked={field.value}
                  disabled={pending}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="accountLinking"
              render={({ field }) => (
                <RealmSwitchRow
                  id="connection-account-linking"
                  label="Account linking"
                  description="Link sign-ins to an existing account with the same email. Email linking only applies when the remote marks email_verified and the connection is trusted."
                  checked={field.value}
                  disabled={pending}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="enabled"
              render={({ field }) => (
                <RealmSwitchRow
                  id="connection-enabled"
                  label="Enabled"
                  checked={field.value}
                  disabled={pending}
                  onCheckedChange={field.onChange}
                />
              )}
            />

            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-medium">Callback URL</p>
              {callbackUrl ? (
                <div className="flex flex-row gap-2">
                  <Input
                    readOnly
                    value={callbackUrl}
                    aria-label="Callback URL"
                    className="font-mono text-xs"
                  />
                  <CopyButton
                    value={callbackUrl}
                    label="Copy callback URL"
                    className="shrink-0"
                  />
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  The callback URL appears after saving.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Register it as a redirect URI on the remote Conduit.
              </p>
            </div>

            <SheetFooter>
              <Button type="submit" disabled={pending || !formState.isValid}>
                {isEdit ? 'Save changes' : 'Add connection'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

const trimSlashes = (value: string) => value.replace(/\/+$/, '');

function DiscoveryResult({
  discovery,
  typedIssuer,
  onUseIssuer,
}: Readonly<{
  discovery?: Discovery;
  typedIssuer: string;
  onUseIssuer: (issuer: string) => void;
}>) {
  if (!discovery) return null;
  if (discovery.status === 'error') {
    return (
      <p role="alert" className="text-xs text-destructive">
        Discovery failed: {discovery.message}
      </p>
    );
  }
  const {
    issuer,
    realm,
    authorizationEndpoint,
    tokenEndpoint,
    userinfoEndpoint,
  } = discovery.result;
  const issuerDiffers = trimSlashes(issuer) !== trimSlashes(typedIssuer);
  return (
    <>
      {issuerDiffers && (
        <div
          role="status"
          className="flex flex-row items-center justify-between gap-2 rounded-md bg-callout-warning-muted px-3 py-2 text-xs text-callout-warning-foreground"
        >
          <span className="break-all">
            The remote reports the issuer{' '}
            <span className="font-mono">{issuer}</span>.
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0"
            onClick={() => onUseIssuer(issuer)}
          >
            Use this issuer
          </Button>
        </div>
      )}
      <dl
        data-testid="discovery-result"
        className="flex flex-col gap-1 rounded-md border bg-muted/40 p-3 text-xs"
      >
        <div>
          <dt className="font-medium">Remote realm</dt>
          <dd className="font-mono">{realm ?? 'global'}</dd>
        </div>
        <div>
          <dt className="font-medium">Authorization endpoint</dt>
          <dd className="break-all font-mono">{authorizationEndpoint}</dd>
        </div>
        <div>
          <dt className="font-medium">Token endpoint</dt>
          <dd className="break-all font-mono">{tokenEndpoint}</dd>
        </div>
        {userinfoEndpoint && (
          <div>
            <dt className="font-medium">Userinfo endpoint</dt>
            <dd className="break-all font-mono">{userinfoEndpoint}</dd>
          </div>
        )}
      </dl>
    </>
  );
}
