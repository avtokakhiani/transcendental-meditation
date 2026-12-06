-- One operational heartbeat, no participant data or unbounded history.
BEGIN TRY
BEGIN TRAN;
CREATE TABLE [dbo].[meeting_worker_health] (
  [id] INT NOT NULL,
  [completedAt] DATETIME2 NOT NULL,
  [healthy] BIT NOT NULL,
  CONSTRAINT [meeting_worker_health_pkey] PRIMARY KEY CLUSTERED ([id]),
  CONSTRAINT [meeting_worker_health_singleton] CHECK ([id] = 1)
);
COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
