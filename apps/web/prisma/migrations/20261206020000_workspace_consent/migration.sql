-- Existing rows remain unconsented; no backfill or changed retention/defaults.
SET XACT_ABORT ON;
BEGIN TRAN;
ALTER TABLE [dbo].[meeting_registrations] ADD
  [workspaceConsentAt] DATETIME2 NULL,
  [workspaceConsentVersion] VARCHAR(50) NULL,
  [workspaceConsentWithdrawnAt] DATETIME2 NULL;
ALTER TABLE [dbo].[corporate_inquiries] ADD
  [workspaceConsentAt] DATETIME2 NULL,
  [workspaceConsentVersion] VARCHAR(50) NULL,
  [workspaceConsentWithdrawnAt] DATETIME2 NULL;
ALTER TABLE [dbo].[privacy_erasures] ALTER COLUMN [externalEmailIds] NVARCHAR(1000) NULL;
COMMIT TRAN;
