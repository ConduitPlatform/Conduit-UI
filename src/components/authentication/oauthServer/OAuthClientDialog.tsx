'use client';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { InputField } from '@/components/ui/form-inputs/InputField';
import SelectField from '@/components/ui/form-inputs/SelectField';
import { UrlTagInput } from '@/components/ui/form-inputs/TagInputField';
import { RealmSwitchRow } from '@/components/authentication/teams/manageTeam/realm/RealmSwitchRow';
import { ScopeCheckboxes } from '@/components/authentication/oauthServer/ScopeCheckboxes';
import { rhfZodResolver } from '@/lib/zod-form';
import {
  DEFAULT_OAUTH_CLIENT_VALUES,
  oauthClientFormSchema,
  toOAuthClientFormValues,
  type OAuthClientFormValues,
} from '@/lib/authentication/oauthServer';
import type { OAuthClient, OAuthServerScope } from '@/lib/models/OAuth';

const TYPE_OPTIONS = [
  { value: 'confidential', label: 'Confidential (server-side, has a secret)' },
  { value: 'public', label: 'Public (SPA or native, no secret)' },
];
const AUTH_METHOD_OPTIONS = [
  { value: 'client_secret_basic', label: 'client_secret_basic' },
  { value: 'client_secret_post', label: 'client_secret_post' },
];

/** Create (no `client`) or edit an OAuth application. The type cannot change after create. */
export function OAuthClientDialog({
  open,
  client,
  availableScopes,
  saving,
  onSubmit,
  onClose,
}: Readonly<{
  open: boolean;
  client: OAuthClient | null;
  /** Scopes the issuer allows. */
  availableScopes: readonly OAuthServerScope[];
  saving: boolean;
  onSubmit: (values: OAuthClientFormValues) => void;
  onClose: () => void;
}>) {
  const form = useForm<OAuthClientFormValues>({
    resolver: rhfZodResolver(oauthClientFormSchema),
    defaultValues: DEFAULT_OAUTH_CLIENT_VALUES,
  });
  const { control, watch, reset, handleSubmit, formState } = form;
  useEffect(() => {
    if (open) {
      const values = client
        ? toOAuthClientFormValues(client)
        : DEFAULT_OAUTH_CLIENT_VALUES;
      reset({
        ...values,
        allowedScopes: values.allowedScopes.filter(scope =>
          availableScopes.includes(scope)
        ),
      });
    }
  }, [open, client, availableScopes, reset]);

  const isPublic = watch('type') === 'public';
  const urisError =
    formState.errors.redirectUris?.message ??
    formState.errors.redirectUris?.root?.message;

  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>
            {client ? 'Edit application' : 'Create application'}
          </DialogTitle>
          <DialogDescription>
            An application that signs users in through this issuer.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <InputField label="Name" fieldName="name" disabled={saving} />
            <SelectField
              label="Type"
              fieldName="type"
              options={TYPE_OPTIONS}
              disabled={saving || client !== null}
              onValueChange={value => {
                form.setValue('type', value as 'confidential' | 'public', {
                  shouldDirty: true,
                });
                form.setValue(
                  'tokenEndpointAuthMethod',
                  value === 'public' ? 'none' : 'client_secret_basic'
                );
                if (value === 'public') form.setValue('requirePkce', true);
              }}
            />
            <div className="flex flex-col gap-1.5">
              <UrlTagInput
                name="redirectUris"
                label="Redirect URIs"
                description="https, or http for localhost only. Custom schemes are for public clients. No fragments or wildcards."
                placeholder="Type a redirect URI and press Enter..."
                disabled={saving}
              />
              {urisError && (
                <p role="alert" className="text-xs text-destructive">
                  {urisError}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-medium">Allowed scopes</Label>
              <Controller
                control={control}
                name="allowedScopes"
                render={({ field }) => (
                  <ScopeCheckboxes
                    idPrefix="oauth-client-scope"
                    options={availableScopes}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={saving}
                  />
                )}
              />
            </div>
            {isPublic ? (
              <p className="text-xs text-muted-foreground">
                Public clients authenticate with PKCE only: the token endpoint
                method is none.
              </p>
            ) : (
              <>
                <SelectField
                  label="Token endpoint auth method"
                  fieldName="tokenEndpointAuthMethod"
                  options={AUTH_METHOD_OPTIONS}
                  disabled={saving}
                />
                <Controller
                  control={control}
                  name="requirePkce"
                  render={({ field }) => (
                    <RealmSwitchRow
                      id="oauth-client-require-pkce"
                      label="Require PKCE"
                      description="Turn off only for legacy clients or OpenID Connect Basic certification."
                      checked={field.value}
                      disabled={saving}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </>
            )}
            <Controller
              control={control}
              name="firstParty"
              render={({ field }) => (
                <RealmSwitchRow
                  id="oauth-client-first-party"
                  label="First-party app"
                  description="Operated by you. Can skip the consent screen when the issuer's consent mode allows it."
                  checked={field.value}
                  disabled={saving}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {client ? 'Save' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
