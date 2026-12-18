'use client';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import SelectField from '@/components/ui/form-inputs/SelectField';
import { RealmSwitchRow } from '@/components/authentication/teams/manageTeam/realm/RealmSwitchRow';
import { CopyableValue } from '@/components/authentication/oauthServer/CopyableValue';
import { OAuthIssuerActions } from '@/components/authentication/oauthServer/OAuthIssuerActions';
import { OAuthClientsTable } from '@/components/authentication/oauthServer/OAuthClientsTable';
import { ScopeCheckboxes } from '@/components/authentication/oauthServer/ScopeCheckboxes';
import { formatDuration } from '@/lib/authentication/formatDuration';
import {
  ACCESS_TOKEN_LIFETIME_RANGE,
  buildOAuthServerPatch,
  CONSENT_MODE_OPTIONS,
  discoveryUrl,
  oauthServerFormSchema,
  toOAuthServerFormValues,
  type OAuthServerFormValues,
} from '@/lib/authentication/oauthServer';
import { useSettingsSave } from '@/lib/hooks/use-settings-save';
import {
  OAUTH_SERVER_SCOPES,
  type OAuthServerSettings,
  type RealmOAuthServerSettings,
} from '@/lib/models/OAuth';
import { rhfZodResolver } from '@/lib/zod-form';

/**
 * Conduit as an OAuth/OIDC provider for one issuer. `realm` is a realm team id, or `null`
 * for the global issuer. The parent owns the persistence (`onSave` throws on failure) and
 * feeds the saved settings back, so the issuer shows up after the first enable.
 */
export function OAuthServerCard({
  realm,
  settings,
  onSave,
  onIssuerReset,
}: Readonly<{
  realm: string | null;
  settings: OAuthServerSettings | RealmOAuthServerSettings;
  onSave: (patch: ReturnType<typeof buildOAuthServerPatch>) => Promise<void>;
  onIssuerReset: () => void | Promise<void>;
}>) {
  const isRealm = realm !== null;
  const idPrefix = isRealm ? 'realm-oauth-server' : 'global-oauth-server';
  const { save, isSaving } = useSettingsSave('OAuth server');

  // Keyed on the values, not the identity: a refresh after saving a sibling card must not
  // discard unsaved edits here.
  const defaultsKey = JSON.stringify(
    toOAuthServerFormValues(settings, isRealm)
  );
  const defaults = useMemo(
    () => JSON.parse(defaultsKey) as OAuthServerFormValues,
    [defaultsKey]
  );
  const [clientCount, setClientCount] = useState(0);
  const form = useForm<OAuthServerFormValues>({
    resolver: rhfZodResolver(oauthServerFormSchema),
    defaultValues: defaults,
  });
  const { control, reset, watch, register, handleSubmit, formState } = form;
  useEffect(() => {
    reset(defaults);
  }, [defaults, reset]);

  const enabled = watch('enabled');
  const offlineAccess = watch('offlineAccess');
  const accessText = formatDuration(watch('accessTokenLifetime') * 1000);
  const refreshText = formatDuration(watch('refreshTokenLifetime') * 1000);
  const errors = formState.errors;

  const onSubmit = async (values: OAuthServerFormValues) => {
    await save({
      successMessage: 'OAuth server saved',
      action: () => onSave(buildOAuthServerPatch(values, isRealm)),
    });
  };

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>OAuth server</CardTitle>
            <CardDescription>
              {isRealm
                ? 'Lets applications sign users in to this realm through OAuth 2.0 and OpenID Connect. This realm has its own issuer.'
                : 'Lets applications sign users in through OAuth 2.0 and OpenID Connect. The global issuer serves only users without a home realm. Realm issuers go dark if realms are switched off, while the global one stays up.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Controller
              control={control}
              name="enabled"
              render={({ field }) => (
                <RealmSwitchRow
                  id={`${idPrefix}-enabled`}
                  label="Enable OAuth server"
                  description="Needs a login URL. The issuer is fixed the first time the server is enabled."
                  checked={field.value}
                  disabled={isSaving}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            {settings.enabled && !enabled && clientCount > 0 && (
              <p
                role="status"
                className="rounded-md bg-callout-warning-muted px-3 py-2 text-xs text-callout-warning-foreground"
              >
                Existing applications stop working and their grants are revoked
                once you save.
              </p>
            )}
            {settings.issuer ? (
              <>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <CopyableValue label="Issuer" value={settings.issuer} />
                  <CopyableValue
                    label="Discovery URL"
                    value={discoveryUrl(settings.issuer)}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                The issuer and discovery URL appear here once the server is
                enabled and saved.
              </p>
            )}
            {(settings.issuer || !isRealm) && (
              <OAuthIssuerActions
                realm={realm}
                hasIssuer={Boolean(settings.issuer)}
                onIssuerReset={onIssuerReset}
              />
            )}
            <Separator />
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor={`${idPrefix}-login-url`}
                className="text-sm font-medium"
              >
                Login URL
              </Label>
              <Input
                id={`${idPrefix}-login-url`}
                placeholder="https://login.example.com"
                disabled={isSaving}
                aria-invalid={errors.loginUrl ? true : undefined}
                {...register('loginUrl')}
              />
              <p className="text-xs text-muted-foreground">
                Your login page. It receives{' '}
                <code className="font-mono">?oauth_request=&lt;id&gt;</code> and
                completes the request once the user has signed in. Required to
                enable.
              </p>
              {errors.loginUrl && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.loginUrl.message}
                </p>
              )}
            </div>
            <SelectField
              label="Consent"
              fieldName="consentMode"
              options={CONSENT_MODE_OPTIONS}
              disabled={isSaving}
              classNames={{ selectTrigger: 'max-w-64' }}
            />
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-medium">Allowed scopes</Label>
              <Controller
                control={control}
                name="allowedScopes"
                render={({ field }) => (
                  <ScopeCheckboxes
                    idPrefix={`${idPrefix}-scope`}
                    options={OAUTH_SERVER_SCOPES}
                    value={field.value}
                    onChange={field.onChange}
                    unavailable={offlineAccess ? [] : ['offline_access']}
                    disabled={isSaving}
                  />
                )}
              />
            </div>
            <Separator />
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`${idPrefix}-access-lifetime`}
                  className="text-sm font-medium"
                >
                  Access token lifetime (seconds)
                </Label>
                <div className="flex flex-row items-center gap-3">
                  <Input
                    id={`${idPrefix}-access-lifetime`}
                    type="number"
                    min={ACCESS_TOKEN_LIFETIME_RANGE.min}
                    max={ACCESS_TOKEN_LIFETIME_RANGE.max}
                    className="max-w-48"
                    disabled={isSaving}
                    aria-invalid={errors.accessTokenLifetime ? true : undefined}
                    {...register('accessTokenLifetime', {
                      valueAsNumber: true,
                    })}
                  />
                  {accessText && (
                    <span className="text-xs text-muted-foreground">
                      = {accessText}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  60 to 3600 seconds. ID tokens use the same lifetime.
                </p>
                {errors.accessTokenLifetime && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.accessTokenLifetime.message}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`${idPrefix}-refresh-lifetime`}
                  className="text-sm font-medium"
                >
                  Refresh token lifetime (seconds)
                </Label>
                <div className="flex flex-row items-center gap-3">
                  <Input
                    id={`${idPrefix}-refresh-lifetime`}
                    type="number"
                    className="max-w-48"
                    disabled={isSaving}
                    aria-invalid={
                      errors.refreshTokenLifetime ? true : undefined
                    }
                    {...register('refreshTokenLifetime', {
                      valueAsNumber: true,
                    })}
                  />
                  {refreshText && (
                    <span className="text-xs text-muted-foreground">
                      = {refreshText}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Absolute lifetime of a refresh token family.
                </p>
                {errors.refreshTokenLifetime && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.refreshTokenLifetime.message}
                  </p>
                )}
              </div>
            </div>
            <Controller
              control={control}
              name="offlineAccess"
              render={({ field }) => (
                <RealmSwitchRow
                  id={`${idPrefix}-offline-access`}
                  label="Offline access"
                  description="Issue refresh tokens to applications that request the offline_access scope."
                  checked={field.value}
                  disabled={isSaving}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            {isRealm && (
              <Controller
                control={control}
                name="allowGuests"
                render={({ field }) => (
                  <RealmSwitchRow
                    id={`${idPrefix}-allow-guests`}
                    label="Allow guests"
                    description="Guests of this realm can sign in to its applications. Off by default: home users only."
                    checked={field.value === true}
                    disabled={isSaving}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            )}
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!formState.isDirty || isSaving}
              onClick={() => reset(defaults)}
            >
              Reset
            </Button>
            <Button type="submit" disabled={!formState.isDirty || isSaving}>
              Save changes
            </Button>
          </CardFooter>
        </form>
      </Form>
      {settings.enabled && (
        <>
          <Separator />
          <CardContent className="pt-6">
            <OAuthClientsTable
              realm={realm}
              availableScopes={settings.allowedScopes}
              onCountChange={setClientCount}
            />
          </CardContent>
        </>
      )}
    </Card>
  );
}
