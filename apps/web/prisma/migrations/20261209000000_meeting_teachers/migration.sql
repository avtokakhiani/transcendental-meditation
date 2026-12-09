-- Additive directory and assignments. The owner confirms Avtandil currently
-- conducts all upcoming published meetings. Do not infer historical teachers.
SET XACT_ABORT ON;
BEGIN TRAN;
CREATE TABLE [dbo].[teachers] (
  [id] UNIQUEIDENTIFIER NOT NULL,
  [fullName] NVARCHAR(201) NOT NULL,
  [isActive] BIT NOT NULL CONSTRAINT [teachers_isActive_df] DEFAULT 1,
  [createdAt] DATETIME2 NOT NULL CONSTRAINT [teachers_createdAt_df] DEFAULT SYSUTCDATETIME(),
  [updatedAt] DATETIME2 NOT NULL,
  CONSTRAINT [teachers_pkey] PRIMARY KEY ([id])
);
CREATE TABLE [dbo].[introductory_meeting_teachers] (
  [meetingId] UNIQUEIDENTIFIER NOT NULL,
  [teacherId] UNIQUEIDENTIFIER NOT NULL,
  CONSTRAINT [introductory_meeting_teachers_pkey] PRIMARY KEY ([meetingId], [teacherId]),
  CONSTRAINT [introductory_meeting_teachers_meetingId_fkey] FOREIGN KEY ([meetingId])
    REFERENCES [dbo].[introductory_meetings]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT [introductory_meeting_teachers_teacherId_fkey] FOREIGN KEY ([teacherId])
    REFERENCES [dbo].[teachers]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION
);
CREATE INDEX [introductory_meeting_teachers_teacherId_idx] ON [dbo].[introductory_meeting_teachers]([teacherId]);
DECLARE @teacher UNIQUEIDENTIFIER = 'd9c94fd4-6fbb-4d8e-8d50-47d61bf78b34';
INSERT INTO [dbo].[teachers] ([id], [fullName], [isActive], [updatedAt])
  VALUES (@teacher, N'ავთანდილ კახიანი', 1, SYSUTCDATETIME());
INSERT INTO [dbo].[introductory_meeting_teachers] ([meetingId], [teacherId])
  SELECT [id], @teacher FROM [dbo].[introductory_meetings]
  WHERE [startsAt] > SYSUTCDATETIME() AND [status] IN (N'open', N'closed');
COMMIT TRAN;
