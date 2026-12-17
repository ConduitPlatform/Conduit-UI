'use client';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Icon button that copies `value`; shows a check for a moment. A denied clipboard is ignored. */
export function CopyButton({
  value,
  label,
  className,
}: Readonly<{ value: string; label: string; className?: string }>) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  };
  const Icon = copied ? Check : Copy;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className ?? 'h-7 w-7 shrink-0'}
      aria-label={label}
      onClick={copy}
    >
      <Icon className="h-3.5 w-3.5" />
    </Button>
  );
}
