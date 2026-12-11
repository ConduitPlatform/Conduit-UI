'use client';

import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { LoaderIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/lib/hooks/use-toast';
import { rhfZodResolver } from '@/lib/zod-form';
import { adminLogout } from '@/lib/api';
import { changePassword } from '@/lib/api/settings';
import { reauthErrorMessage } from '@/lib/logic/api-error';
import { validatePasswordChange } from '@/lib/admin-auth/password-change';

const FormSchema = z
  .object({
    oldPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, ctx) => {
    for (const issue of validatePasswordChange(values)) {
      ctx.addIssue({
        code: 'custom',
        path: [issue.path],
        message: issue.message,
      });
    }
  });

type FormValues = z.infer<typeof FormSchema>;

const fields: {
  name: keyof FormValues;
  label: string;
  autoComplete: string;
}[] = [
  {
    name: 'oldPassword',
    label: 'Current password',
    autoComplete: 'current-password',
  },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
  {
    name: 'confirmPassword',
    label: 'Confirm new password',
    autoComplete: 'new-password',
  },
];

export function ChangePasswordForm() {
  const router = useRouter();
  const { toast } = useToast();
  const form = useForm<FormValues>({
    resolver: rhfZodResolver(FormSchema),
    defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' },
  });
  const { control, handleSubmit, setError, formState } = form;
  const { isSubmitting, isSubmitSuccessful, errors } = formState;
  const busy = isSubmitting || isSubmitSuccessful;

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await changePassword(data.oldPassword, data.newPassword);
      if (!result.ok) {
        setError('root', { message: reauthErrorMessage(result) });
        return;
      }
      toast({ title: 'Password changed' });
      router.replace('/');
    } catch {
      setError('root', {
        message:
          'Could not change the password. Check your current password and try again.',
      });
    }
  };

  const onSignOut = async () => {
    await adminLogout();
    router.replace('/login');
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3">
        {fields.map(({ name, label, autoComplete }) => (
          <FormField
            key={name}
            control={control}
            name={name}
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete={autoComplete}
                    disabled={busy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        {errors.root && (
          <p className="text-sm text-destructive">{errors.root.message}</p>
        )}
        <Button type="submit" disabled={busy} className="w-full">
          {busy && <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />}
          Set new password
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          className="w-full"
          onClick={onSignOut}
        >
          Sign out
        </Button>
      </form>
    </Form>
  );
}
