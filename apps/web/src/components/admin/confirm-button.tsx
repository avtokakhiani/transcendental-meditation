'use client';

import { dangerButton } from './ui';

/** Submit button that asks first. */
export function ConfirmButton({ message, children, requireHydration = false, className = dangerButton }: { message: string; requireHydration?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button
      // A native submit can post before React has installed the confirmation handler.
      type={requireHydration ? 'button' : 'submit'}
      className={className}
      onClick={(event) => {
        if (!confirm(message)) event.preventDefault();
        else if (requireHydration) event.currentTarget.form?.requestSubmit();
      }}
    >
      {children}
    </button>
  );
}
