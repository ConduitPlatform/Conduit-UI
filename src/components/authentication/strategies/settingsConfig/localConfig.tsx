'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { rhfZodResolver } from '@/lib/zod-form';
import React from 'react';
import { StrategyFormProps } from '@/components/authentication/strategies/interface/StrategyFormProps.interface';
import { Form } from '@/components/ui/form';
import SwitchField from '@/components/ui/form-inputs/SwitchField';
import { InputField } from '@/components/ui/form-inputs/InputField';
import { Button } from '@/components/ui/button';
import SelectField from '@/components/ui/form-inputs/SelectField';
import {
  LOCAL_VERIFICATION_METHODS,
  type LocalConfig,
  type LocalVerificationMethod,
} from '@/lib/models/authentication/local.config';

const DEFAULT_RESEND_THRESHOLD_MS = 60000;

const authStrategySchema = z
  .object({
    enabled: z.boolean().default(true),
    verification: z.object({
      required: z.boolean().default(false),
      send_email: z.boolean().default(false),
      method: z.enum(LOCAL_VERIFICATION_METHODS).default('link'),
      redirect_uri: z.string().default(''),
      resend_threshold: z.preprocess(
        value =>
          value === '' || value === null || value === undefined
            ? undefined
            : Number(value),
        z
          .number({ error: 'Enter a number of milliseconds' })
          .min(0, 'Must be 0 or greater')
          .transform(Math.round)
      ),
    }),
    forgot_password_redirect_uri: z.string().default(''),
    username_auth_enabled: z.boolean().default(false),
  })
  .superRefine((values, ctx) => {
    const { required, send_email, method, redirect_uri } = values.verification;
    if (
      required &&
      send_email &&
      method === 'link' &&
      redirect_uri.trim() === ''
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['verification', 'redirect_uri'],
        message: 'A redirect URI is required for link verification',
      });
    }
  });

type LocalStrategyFormValues = z.output<typeof authStrategySchema>;

// `method` arrives as an arbitrary string from the API; localFormValues narrows it.
type LocalConfigInput = Partial<Omit<LocalConfig['local'], 'verification'>> & {
  verification?: Partial<
    Omit<LocalConfig['local']['verification'], 'method'>
  > & {
    method?: string;
  };
};

function verificationMethod(value: unknown): LocalVerificationMethod {
  return LOCAL_VERIFICATION_METHODS.find(method => method === value) ?? 'link';
}

function resendThreshold(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.trunc(value)
    : DEFAULT_RESEND_THRESHOLD_MS;
}

function localFormValues(
  data: LocalConfigInput | undefined
): LocalStrategyFormValues {
  return {
    ...data,
    enabled: data?.enabled ?? true,
    verification: {
      ...data?.verification,
      required: data?.verification?.required ?? false,
      send_email: data?.verification?.send_email ?? false,
      method: verificationMethod(data?.verification?.method),
      redirect_uri: data?.verification?.redirect_uri ?? '',
      resend_threshold: resendThreshold(data?.verification?.resend_threshold),
    },
    forgot_password_redirect_uri: data?.forgot_password_redirect_uri ?? '',
    username_auth_enabled: data?.username_auth_enabled ?? false,
  };
}

export const LocalConfigForm: React.FC<
  Omit<StrategyFormProps<LocalStrategyFormValues>, 'data'> & {
    data?: LocalConfigInput;
  }
> = ({ data, onSubmit, onCancel }) => {
  const form = useForm<LocalStrategyFormValues>({
    resolver: rhfZodResolver(authStrategySchema),
    defaultValues: localFormValues(data),
  });
  const { isSubmitting } = form.formState;
  const verificationRequired = form.watch('verification.required');
  const sendEmail = form.watch('verification.send_email');
  const method = form.watch('verification.method');

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <div className={'flex flex-col gap-1'}>
          <div className={'flex flex-row gap-x-1'}>
            <SwitchField fieldName={'enabled'} label={'Enabled'} />
          </div>
          <div className={'flex flex-row gap-x-1'}>
            <SwitchField
              fieldName={'verification.required'}
              label={'Email verification required'}
            />
            {verificationRequired && (
              <SwitchField
                fieldName={'verification.send_email'}
                label={'Send verification email'}
              />
            )}
          </div>
          {verificationRequired && sendEmail && (
            <>
              <SelectField
                fieldName={'verification.method'}
                label={'Verification method'}
                options={[
                  { label: 'Link', value: 'link' },
                  { label: 'Code', value: 'code' },
                ]}
                description={
                  method === 'code'
                    ? 'Users verify their email by entering the code from the message.'
                    : 'Users verify their email by opening the link in the message.'
                }
              />
              {method === 'link' && (
                <InputField
                  fieldName={'verification.redirect_uri'}
                  label={'Verification redirect URI'}
                  description={
                    'Specify where the user will be redirected to after verifying their email'
                  }
                />
              )}
              <InputField
                fieldName={'verification.resend_threshold'}
                label={'Verification Resend Threshold (ms)'}
                type={'number'}
                description={
                  'Specify the threshold in milliseconds for resending verification emails'
                }
              />
            </>
          )}
          <InputField
            fieldName={'forgot_password_redirect_uri'}
            label={'Forgot password redirect URI'}
            description={
              'Specify where the user will be redirected to after clicking the forgot password link in their email'
            }
            classNames={{
              label: 'pl-0 text-sm font-normal text-text-dark-gray',
              description: 'pl-0',
            }}
          />
          <div className={'flex flex-row gap-x-1 items-center'}>
            <SwitchField
              fieldName={'username_auth_enabled'}
              label={'Username authentication enabled'}
            />
          </div>
          <div className={'flex flex-row gap-1 mt-4 justify-end'}>
            <Button type={'reset'} disabled={isSubmitting} onClick={onCancel}>
              Cancel
            </Button>
            <Button type={'submit'} disabled={isSubmitting}>
              Save
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};
