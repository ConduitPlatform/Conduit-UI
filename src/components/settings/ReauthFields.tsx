'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const isReauthComplete = (
  password: string,
  code: string,
  hasTwoFa: boolean
) => password.length > 0 && (!hasTwoFa || /^\d{6}$/.test(code));

interface ReauthFieldsProps {
  hasTwoFa: boolean;
  password: string;
  code: string;
  onPasswordChange: (value: string) => void;
  onCodeChange: (value: string) => void;
}

export function ReauthFields({
  hasTwoFa,
  password,
  code,
  onPasswordChange,
  onCodeChange,
}: ReauthFieldsProps) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="reauth-password">Current password</Label>
        <Input
          id="reauth-password"
          type="password"
          autoComplete="current-password"
          placeholder="Confirm with your password"
          value={password}
          onChange={e => onPasswordChange(e.target.value)}
          required
        />
      </div>
      {hasTwoFa && (
        <div className="space-y-2">
          <Label htmlFor="reauth-code">Authenticator code</Label>
          <Input
            id="reauth-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={e => onCodeChange(e.target.value.replace(/\D/g, ''))}
            required
          />
        </div>
      )}
    </>
  );
}
