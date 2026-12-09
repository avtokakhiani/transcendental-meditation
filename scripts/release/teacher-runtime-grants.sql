-- Separate operator-only step after the reviewed additive migration. Never run
-- automatically at application startup or grant DDL to the runtime identity.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL
  OR OBJECT_ID(N'dbo.teachers', N'U') IS NULL
  OR OBJECT_ID(N'dbo.introductory_meeting_teachers', N'U') IS NULL
  THROW 51000, 'Teacher migration or runtime role missing', 1;
BEGIN TRAN;
GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[teachers] TO [learntm_runtime_role];
GRANT SELECT, INSERT, DELETE ON OBJECT::[dbo].[introductory_meeting_teachers] TO [learntm_runtime_role];
COMMIT TRAN;
