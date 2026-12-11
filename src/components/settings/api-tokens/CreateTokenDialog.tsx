'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/lib/hooks/use-toast';
import { createApiToken } from '@/lib/api/api-tokens';
import {
  ReauthFields,
  isReauthComplete,
} from '@/components/settings/ReauthFields';
import { reauthErrorMessage } from '@/lib/logic/api-error';
import { CreateTokenResponse } from '@/lib/models/api-tokens';

interface CreateTokenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (token: CreateTokenResponse) => void;
  hasTwoFa: boolean;
}

const EXPIRATION_OPTIONS = [
  { label: '7 days', value: '7' },
  { label: '30 days', value: '30' },
  { label: '90 days', value: '90' },
  { label: '1 year', value: '365' },
];

export function CreateTokenDialog({
  open,
  onOpenChange,
  onSuccess,
  hasTwoFa,
}: CreateTokenDialogProps) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [expiration, setExpiration] = useState('90');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const { toast } = useToast();

  const reset = () => {
    setName('');
    setExpiration('90');
    setPassword('');
    setCode('');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await createApiToken({
        name,
        expiresInDays: parseInt(expiration, 10),
        password,
        ...(hasTwoFa ? { code } : {}),
      });
      if (!result.ok) {
        toast({
          title: 'Error',
          description: reauthErrorMessage(result),
          variant: 'destructive',
        });
        setCode('');
        return;
      }
      toast({
        title: 'Token created',
        description: 'Your API token has been created successfully.',
      });
      reset();
      onSuccess(result.data);
    } catch (error) {
      setCode('');
      toast({
        title: 'Error',
        description: 'Failed to create API token',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create API Token</DialogTitle>
          <DialogDescription>
            Create a new API token for programmatic access. The token will only
            be shown once after creation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Token Name</Label>
            <Input
              id="name"
              placeholder="e.g., MCP Access Token"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiration">Expiration</Label>
            <Select value={expiration} onValueChange={setExpiration}>
              <SelectTrigger>
                <SelectValue placeholder="Select expiration" />
              </SelectTrigger>
              <SelectContent>
                {EXPIRATION_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ReauthFields
            hasTwoFa={hasTwoFa}
            password={password}
            code={code}
            onPasswordChange={setPassword}
            onCodeChange={setCode}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                loading ||
                !name.trim() ||
                !isReauthComplete(password, code, hasTwoFa)
              }
            >
              {loading ? 'Creating...' : 'Create Token'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
