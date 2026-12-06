-- Forward-only correction: retain every existing status and allow the
-- application's existing cancellation branch. No row/default changes.
BEGIN TRY
BEGIN TRAN;

ALTER TABLE [dbo].[introductory_meetings]
  DROP CONSTRAINT [introductory_meetings_status_check];
ALTER TABLE [dbo].[introductory_meetings] WITH CHECK
  ADD CONSTRAINT [introductory_meetings_status_check]
  CHECK ([status] IN ('draft', 'open', 'closed', 'cancelled'));

COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
