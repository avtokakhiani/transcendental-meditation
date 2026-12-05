BEGIN TRY
BEGIN TRAN;
ALTER TABLE [dbo].[meeting_deliveries] ADD
  [scope] NVARCHAR(20) NOT NULL CONSTRAINT [meeting_deliveries_scope_df] DEFAULT 'registration',
  [targetId] UNIQUEIDENTIFIER,
  [corporateInquiryId] UNIQUEIDENTIFIER;
-- Compile references to newly added columns only after the ADD executes.
EXEC sp_executesql N'UPDATE [dbo].[meeting_deliveries] SET [targetId] = [registrationId];
ALTER TABLE [dbo].[meeting_deliveries] ALTER COLUMN [targetId] UNIQUEIDENTIFIER NOT NULL;
ALTER TABLE [dbo].[meeting_deliveries] DROP CONSTRAINT [meeting_deliveries_registrationId_kind_key];
ALTER TABLE [dbo].[meeting_deliveries] ALTER COLUMN [registrationId] UNIQUEIDENTIFIER NULL;
ALTER TABLE [dbo].[meeting_deliveries] ADD CONSTRAINT [meeting_deliveries_scope_targetId_kind_key] UNIQUE NONCLUSTERED ([scope], [targetId], [kind]);
ALTER TABLE [dbo].[meeting_deliveries] ADD CONSTRAINT [meeting_deliveries_corporateInquiryId_fkey] FOREIGN KEY ([corporateInquiryId]) REFERENCES [dbo].[corporate_inquiries]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE [dbo].[meeting_deliveries] ADD CONSTRAINT [meeting_deliveries_target_check] CHECK (
  ([scope] = ''registration'' AND [registrationId] IS NOT NULL AND [registrationId] = [targetId] AND [corporateInquiryId] IS NULL AND [kind] IN (''confirmation'', ''reminder'')) OR
  ([scope] = ''corporate'' AND [corporateInquiryId] IS NOT NULL AND [corporateInquiryId] = [targetId] AND [registrationId] IS NULL AND [kind] IN (''confirmation'', ''administrator''))
);
CREATE NONCLUSTERED INDEX [meeting_deliveries_registrationId_idx] ON [dbo].[meeting_deliveries]([registrationId]);
CREATE NONCLUSTERED INDEX [meeting_deliveries_corporateInquiryId_idx] ON [dbo].[meeting_deliveries]([corporateInquiryId]);';
COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
