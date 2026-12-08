import { PRIVACY_POLICY_VERSION } from '@/lib/privacy-policy-version';
import { hasWorkspaceConsent } from '@/lib/workspace-consent';

type WorkspaceRecord = {
  createdAt?: Date; privacyPolicyVersion?: string | null;
  workspaceConsentAt?: Date | null; workspaceConsentVersion?: string | null;
  workspaceConsentWithdrawnAt?: Date | null;
};

/** Valid service requests and historical consent records share existing privacy safeguards. */
export function hasWorkspaceRequest(record: WorkspaceRecord) {
  if (record.workspaceConsentWithdrawnAt) return false;
  // Never relabel an old consent record or override its historical eligibility.
  if (record.workspaceConsentAt) return hasWorkspaceConsent(record);
  return record.privacyPolicyVersion === PRIVACY_POLICY_VERSION
    && record.createdAt instanceof Date && Number.isFinite(record.createdAt.getTime());
}
