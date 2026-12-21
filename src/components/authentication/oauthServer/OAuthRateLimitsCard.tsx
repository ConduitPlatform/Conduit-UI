'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  buildRateLimitsPatch,
  OAUTH_RATE_LIMIT_LABELS,
  OAUTH_RATE_LIMIT_MAX_INTERVAL,
  OAUTH_RATE_LIMIT_MAX_REQUESTS,
  oauthRateLimitsSchema,
} from '@/lib/authentication/oauthRateLimits';
import { useSettingsSave } from '@/lib/hooks/use-settings-save';
import {
  OAUTH_RATE_LIMIT_KEYS,
  type OAuthRateLimits,
} from '@/lib/models/OAuth';
import { rhfZodResolver } from '@/lib/zod-form';

/** Per-IP limits on the OAuth endpoints. Shared by every issuer, so global only. */
export function OAuthRateLimitsCard({
  limits,
  onSave,
}: Readonly<{
  limits: OAuthRateLimits;
  onSave: (patch: Partial<OAuthRateLimits>) => Promise<void>;
}>) {
  const { save, isSaving } = useSettingsSave('OAuth rate limits');
  const form = useForm<OAuthRateLimits>({
    resolver: rhfZodResolver(oauthRateLimitsSchema),
    defaultValues: limits,
  });
  const { register, reset, handleSubmit, formState } = form;
  const limitsKey = JSON.stringify(limits);
  useEffect(() => {
    reset(JSON.parse(limitsKey) as OAuthRateLimits);
  }, [limitsKey, reset]);

  const onSubmit = (values: OAuthRateLimits) =>
    save({
      successMessage: 'Rate limits saved',
      action: () => onSave(buildRateLimitsPatch(values, limits)),
      onSuccess: () => reset(values),
    });

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardHeader>
          <CardTitle>OAuth rate limits</CardTitle>
          <CardDescription>
            Requests allowed per client IP in each window, on the OAuth server
            endpoints of every issuer and on Conduit connection sign-in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Endpoint</th>
                <th className="pb-2 font-medium">Max requests</th>
                <th className="pb-2 font-medium">Window (seconds)</th>
              </tr>
            </thead>
            <tbody>
              {OAUTH_RATE_LIMIT_KEYS.map(key => {
                const { label, description } = OAUTH_RATE_LIMIT_LABELS[key];
                const error = formState.errors[key];
                return (
                  <tr key={key} className="align-top">
                    <td className="py-1.5 pr-3">
                      <div className="font-medium">{label}</div>
                      <div className="text-xs text-muted-foreground">
                        {description}
                      </div>
                    </td>
                    <td className="py-1.5 pr-3">
                      <Input
                        type="number"
                        min={1}
                        max={OAUTH_RATE_LIMIT_MAX_REQUESTS}
                        aria-label={`${label} max requests`}
                        className="max-w-36"
                        disabled={isSaving}
                        aria-invalid={error?.maxRequests ? true : undefined}
                        {...register(`${key}.maxRequests`, {
                          valueAsNumber: true,
                        })}
                      />
                      {error?.maxRequests && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-destructive"
                        >
                          {error.maxRequests.message}
                        </p>
                      )}
                    </td>
                    <td className="py-1.5">
                      <Input
                        type="number"
                        min={1}
                        max={OAUTH_RATE_LIMIT_MAX_INTERVAL}
                        aria-label={`${label} window in seconds`}
                        className="max-w-36"
                        disabled={isSaving}
                        aria-invalid={error?.resetInterval ? true : undefined}
                        {...register(`${key}.resetInterval`, {
                          valueAsNumber: true,
                        })}
                      />
                      {error?.resetInterval && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-destructive"
                        >
                          {error.resetInterval.message}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={!formState.isDirty || isSaving}
            onClick={() => reset(limits)}
          >
            Reset
          </Button>
          <Button type="submit" disabled={!formState.isDirty || isSaving}>
            Save rate limits
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
