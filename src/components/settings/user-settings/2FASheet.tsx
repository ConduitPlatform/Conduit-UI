'use client';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import * as z from 'zod';
import { toast } from '@/lib/hooks/use-toast';
import { rhfZodResolver } from '@/lib/zod-form';
import { useForm } from 'react-hook-form';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAlerts } from '@/components/providers/AlertProvider';
import { Switch } from '@/components/ui/switch';
import {
  disableTwoFA,
  enableTwoFA,
  verifyQrCodeRequest,
} from '@/lib/api/settings';
import { CheckIcon, LucideX } from 'lucide-react';
import { ErrorPre } from '@/components/ui/error-pre';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { reauthErrorMessage } from '@/lib/logic/api-error';
import {
  ReauthFields,
  isReauthComplete,
} from '@/components/settings/ReauthFields';

const FormSchema = z.object({
  code: z.string(),
});

export const TwoFASheet = ({ hasTwoFa }: { hasTwoFa: boolean }) => {
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState<string>('');
  const [switchValue, setSwitchValue] = useState<boolean>(false);
  const [reauth, setReauth] = useState<'enable' | 'disable' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const { addAlert } = useAlerts();
  const router = useRouter();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: rhfZodResolver(FormSchema),
  });

  const { reset, formState, handleSubmit, control } = form;

  useEffect(() => {
    if (hasTwoFa) {
      setSwitchValue(hasTwoFa);
    } else {
      setSwitchValue(false);
    }
  }, [hasTwoFa]);

  useEffect(() => {
    if (!open && formState.isSubmitted) {
      setOpen(false);
      reset();
    }
    if (!open && formState.isDirty) {
      addAlert({
        title: '2FA',
        description:
          'Are you sure you want to close this sheet? 2FA is not enabled yet',
        cancelText: 'Cancel',
        actionText: 'Close',
        onDecision: cancel => {
          if (!cancel) {
            return reset();
          }
          setOpen(true);
        },
      });
    }
  }, [open]);

  const disabling = reauth === 'disable';
  const [submitLabel, busyLabel] = disabling
    ? ['Disable 2FA', 'Disabling...']
    : ['Continue', 'Continuing...'];

  const closeReauth = () => {
    setReauth(null);
    setPassword('');
    setCode('');
  };

  const showError = (description: string) => {
    setCode('');
    toast({ title: '2FA', variant: 'destructive', description });
  };

  const handleEnable = async () => {
    try {
      const result = await enableTwoFA(password);
      if (!result.ok) return showError(reauthErrorMessage(result));
      setQr(result.data);
      closeReauth();
      setOpen(true);
    } catch {
      showError('Failed to start Two Factor Authentication setup');
    }
  };

  const handleDisable = async () => {
    try {
      const result = await disableTwoFA(password, code);
      if (!result.ok) return showError(reauthErrorMessage(result));
      toast({
        title: '2FA',
        description: (
          <div className={'flex flex-row items-center space-x-2.5'}>
            <CheckIcon className={'w-8 h-8'} />
            <p className="text-sm text-foreground">
              Successfully disabled Two Factor Authentication!
            </p>
          </div>
        ),
      });
      setSwitchValue(false);
      closeReauth();
    } catch {
      showError('Failed to disable Two Factor Authentication');
    }
  };

  const handleReauth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await (disabling ? handleDisable() : handleEnable());
    setSubmitting(false);
  };

  function onSubmit(data: z.infer<typeof FormSchema>) {
    verifyQrCodeRequest(data.code)
      .then(res => {
        setOpen(false);
        setSwitchValue(true);
        router.refresh();
        toast({
          title: '2FA',
          description: (
            <div className={'flex flex-row items-center space-x-2.5'}>
              <p className="text-sm text-foreground">
                Two factor Authentication Enabled!
              </p>
            </div>
          ),
        });
      })
      .catch(err => {
        toast({
          title: '2FA',
          description: (
            <div className={'flex flex-col'}>
              <div className={'flex flex-row text-destructive items-center'}>
                <LucideX className={'w-8 h-8'} />
                <p className="text-sm">Failed to update with:</p>
              </div>
              <ErrorPre>{err.message}</ErrorPre>
            </div>
          ),
        });
      });
  }

  return (
    <>
      <Dialog
        open={reauth !== null}
        onOpenChange={next => !next && closeReauth()}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {disabling ? 'Disable' : 'Enable'} Two Factor Authentication
            </DialogTitle>
            <DialogDescription>
              {disabling
                ? 'Confirm with your current password and an authenticator code.'
                : 'Confirm with your current password to continue.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReauth} className="space-y-4">
            <ReauthFields
              hasTwoFa={disabling}
              password={password}
              code={code}
              onPasswordChange={setPassword}
              onCodeChange={setCode}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeReauth}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  submitting || !isReauthComplete(password, code, disabling)
                }
              >
                {submitting ? busyLabel : submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Sheet open={open} onOpenChange={open => setOpen(open)}>
        <Switch
          onClick={() => setReauth(switchValue ? 'disable' : 'enable')}
          checked={switchValue}
          defaultValue={switchValue.toString()}
          value={switchValue.toString()}
        />
        <SheetContent side="right">
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <SheetHeader>
                <SheetTitle>Enable Two Factor Authentication</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 py-4 items-center">
                <img
                  src={qr}
                  style={{ border: `2px solid` }}
                  width="200px"
                  height="auto"
                  alt="qrCode"
                />
                <FormField
                  control={control}
                  name="code"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-4">
                      <FormLabel className={'text-center'}>
                        Please scan the QR code above and insert your
                        verification code to continue
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="verification code"
                          type={'password'}
                          className="col-span-3"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className={'text-right col-span-4'} />
                    </FormItem>
                  )}
                />
              </div>
              <SheetFooter>
                <Button type="submit">Proceed</Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </>
  );
};
