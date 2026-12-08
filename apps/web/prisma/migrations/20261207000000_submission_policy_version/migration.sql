-- Nullable metadata only. Preserve every historical consent value and timestamp.
-- createdAt already records the actual accepted submission time.
SET XACT_ABORT ON;
BEGIN TRAN;
ALTER TABLE [dbo].[meeting_registrations] ADD [privacyPolicyVersion] VARCHAR(50) NULL;
ALTER TABLE [dbo].[corporate_inquiries] ADD [privacyPolicyVersion] VARCHAR(50) NULL;
COMMIT TRAN;
