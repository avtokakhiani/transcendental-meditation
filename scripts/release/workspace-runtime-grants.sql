-- Entra database-owner operator only, AFTER separately approved migrations.
-- The migration SQL user has no authority to delegate these grants.
-- This file is not an application startup hook and is never run automatically.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL
  OR DATABASE_PRINCIPAL_ID(N'app-learntm-prod-runtime') IS NULL
  THROW 51000, 'Existing runtime identity/role missing', 1;
IF OBJECT_ID(N'dbo.meeting_deliveries', N'U') IS NULL
  OR OBJECT_ID(N'dbo.meeting_worker_health', N'U') IS NULL
  OR COL_LENGTH(N'dbo.meeting_registrations', N'workspaceConsentAt') IS NULL
  OR COL_LENGTH(N'dbo.corporate_inquiries', N'workspaceConsentAt') IS NULL
  THROW 51000, 'Reviewed migrations not applied', 1;
BEGIN TRY
BEGIN TRAN;
GRANT SELECT, INSERT, UPDATE, DELETE ON OBJECT::[dbo].[meeting_deliveries] TO [learntm_runtime_role];
GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[meeting_worker_health] TO [learntm_runtime_role];
-- Preserve all prior role memberships, object/column grants and explicit denials.
EXECUTE AS USER = 'app-learntm-prod-runtime';
DECLARE @safe bit = CASE WHEN
  HAS_PERMS_BY_NAME('dbo.meeting_deliveries', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_deliveries', 'OBJECT', 'INSERT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_deliveries', 'OBJECT', 'UPDATE') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_deliveries', 'OBJECT', 'DELETE') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_worker_health', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_worker_health', 'OBJECT', 'INSERT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.meeting_worker_health', 'OBJECT', 'UPDATE') = 1 AND
  HAS_PERMS_BY_NAME('dbo.privacy_erasures', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo._prisma_migrations', 'OBJECT', 'SELECT') = 0 AND
  HAS_PERMS_BY_NAME('dbo._prisma_migrations', 'OBJECT', 'UPDATE') = 0 AND
  HAS_PERMS_BY_NAME('dbo', 'SCHEMA', 'ALTER') = 0 AND
  HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'CREATE TABLE') = 0
  THEN 1 ELSE 0 END;
REVERT;
IF @safe <> 1 THROW 51000, 'Runtime permission boundary mismatch', 1;
COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
