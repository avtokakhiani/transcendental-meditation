BEGIN TRY
BEGIN TRAN;

ALTER TABLE [dbo].[introductory_meetings] ADD
  [endsAt] DATETIME2,
  [calendarEventId] NVARCHAR(100),
  [calendarState] NVARCHAR(20) NOT NULL CONSTRAINT [introductory_meetings_calendarState_df] DEFAULT 'pending',
  [meetUrl] NVARCHAR(500);

CREATE TABLE [dbo].[meeting_deliveries] (
  [id] UNIQUEIDENTIFIER NOT NULL,
  [registrationId] UNIQUEIDENTIFIER NOT NULL,
  [kind] NVARCHAR(20) NOT NULL,
  [state] NVARCHAR(20) NOT NULL CONSTRAINT [meeting_deliveries_state_df] DEFAULT 'pending',
  [dueAt] DATETIME2 NOT NULL,
  [attempts] INT NOT NULL CONSTRAINT [meeting_deliveries_attempts_df] DEFAULT 0,
  [attemptedAt] DATETIME2,
  [sentAt] DATETIME2,
  [providerId] NVARCHAR(100),
  [lastError] NVARCHAR(40),
  CONSTRAINT [meeting_deliveries_pkey] PRIMARY KEY CLUSTERED ([id]),
  CONSTRAINT [meeting_deliveries_registrationId_kind_key] UNIQUE NONCLUSTERED ([registrationId], [kind]),
  CONSTRAINT [meeting_deliveries_registrationId_fkey] FOREIGN KEY ([registrationId]) REFERENCES [dbo].[meeting_registrations]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION
);
CREATE NONCLUSTERED INDEX [meeting_deliveries_state_dueAt_idx] ON [dbo].[meeting_deliveries]([state], [dueAt]);

COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
