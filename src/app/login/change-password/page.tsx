import { Metadata } from 'next';
import Image from 'next/image';
import { LoginIllustration } from '@/icons';
import { ChangePasswordForm } from '@/components/login/ChangePasswordForm';

export const metadata: Metadata = {
  title: 'Set a new password',
  description: 'Replace the initial admin password before continuing.',
};
export const dynamic = 'force-dynamic';
export default function ChangePasswordPage() {
  return (
    <div className="grid h-full grid-cols bg-background text-foreground lg:grid-cols-2">
      <div className="hidden h-full items-center border-r border-border bg-surface-2 text-foreground lg:flex">
        <LoginIllustration />
      </div>
      <div className="flex items-center justify-center lg:p-8">
        <div className="space-y-6 w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <Image
              src={'/conduitLogo.svg'}
              alt={'Conduit Logo'}
              className={'mx-auto'}
              width={300}
              height={56}
            />
            <h1 className="text-2xl font-semibold tracking-tight">
              Set a new password
            </h1>
            <p className="text-sm text-muted-foreground">
              You need to replace your current password before continuing.
            </p>
          </div>
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
