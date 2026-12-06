import { WORKSPACE_CONSENT_VERSION, workspaceConsentLabel, workspaceConsentNotice } from '@/lib/workspace-consent';

export function WorkspaceConsent({ id, disabled = false }: { id: string; disabled?: boolean }) {
  return <div className="my-5 space-y-3 text-sm leading-7">
    <p id={`${id}-notice`}>{workspaceConsentNotice}</p>
    <p>ტელეფონით შეთანხმება: <a href="tel:+995511308939" className="underline underline-offset-4">+995 511 30 89 39</a>.</p>
    <input type="hidden" name="workspaceConsentVersion" value={WORKSPACE_CONSENT_VERSION} />
    <label className="flex items-start gap-3" htmlFor={`${id}-consent`}>
      <input id={`${id}-consent`} name="workspaceTransferConsent" type="checkbox" value="yes" required disabled={disabled}
        aria-describedby={`${id}-notice`} className="mt-2 shrink-0" />
      <span>{workspaceConsentLabel}</span>
    </label>
  </div>;
}

export function TelephoneAlternative() {
  return <p className="my-4 text-sm leading-7">Google-ის გამოყენების გარეშე ტელეფონით შეთანხმება: <a href="tel:+995511308939" className="underline underline-offset-4">+995 511 30 89 39</a>.</p>;
}
