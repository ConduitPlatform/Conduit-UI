'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { OAuthServerScope } from '@/lib/models/OAuth';

/** `openid` is always on; `unavailable` scopes are shown unchecked and disabled. */
export function ScopeCheckboxes({
  idPrefix,
  options,
  value,
  onChange,
  unavailable = [],
  disabled,
}: Readonly<{
  idPrefix: string;
  options: readonly OAuthServerScope[];
  value: OAuthServerScope[];
  onChange: (value: OAuthServerScope[]) => void;
  unavailable?: OAuthServerScope[];
  disabled?: boolean;
}>) {
  return (
    <div className="flex flex-row flex-wrap gap-x-6 gap-y-2">
      {options.map(scope => {
        const locked = scope === 'openid';
        const off = unavailable.includes(scope);
        return (
          <div key={scope} className="flex items-center gap-2">
            <Checkbox
              id={`${idPrefix}-${scope}`}
              checked={!off && (locked || value.includes(scope))}
              disabled={disabled || locked || off}
              onCheckedChange={checked =>
                onChange(
                  checked === true
                    ? [...value, scope]
                    : value.filter(item => item !== scope)
                )
              }
            />
            <Label
              htmlFor={`${idPrefix}-${scope}`}
              className="font-mono text-sm"
            >
              {scope}
            </Label>
          </div>
        );
      })}
    </div>
  );
}
