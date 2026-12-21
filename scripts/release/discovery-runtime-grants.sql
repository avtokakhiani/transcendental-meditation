-- Prepared only. Requires separate production migration/release approval.
-- Existing Entra owner operator; never run at application startup.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL
  OR DATABASE_PRINCIPAL_ID(N'app-learntm-prod-runtime') IS NULL
  THROW 51000, 'Existing runtime identity/role missing', 1;
IF OBJECT_ID(N'dbo.indexnow_jobs', N'U') IS NULL
  OR OBJECT_ID(N'dbo.article_categories', N'U') IS NULL
  OR OBJECT_ID(N'dbo.article_category_aliases', N'U') IS NULL
  OR OBJECT_ID(N'dbo.editorial_tags', N'U') IS NULL
  OR OBJECT_ID(N'dbo.contributors', N'U') IS NULL
  THROW 51000, 'Discovery migration missing', 1;
BEGIN TRY
 BEGIN TRAN;
 GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[article_categories] TO [learntm_runtime_role];
 GRANT SELECT, INSERT, UPDATE, DELETE ON OBJECT::[dbo].[article_category_aliases] TO [learntm_runtime_role];
 GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[editorial_tags] TO [learntm_runtime_role];
 GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[contributors] TO [learntm_runtime_role];
 GRANT SELECT, INSERT, UPDATE ON OBJECT::[dbo].[indexnow_jobs] TO [learntm_runtime_role];
 -- Retirement/merging preserve stable records; runtime needs no table DDL/history access.
 EXECUTE AS USER = 'app-learntm-prod-runtime';
 DECLARE @safe bit = CASE WHEN
  HAS_PERMS_BY_NAME('dbo.indexnow_jobs','OBJECT','SELECT')=1 AND
  HAS_PERMS_BY_NAME('dbo.indexnow_jobs','OBJECT','INSERT')=1 AND
  HAS_PERMS_BY_NAME('dbo.indexnow_jobs','OBJECT','UPDATE')=1 AND
  HAS_PERMS_BY_NAME('dbo._prisma_migrations','OBJECT','SELECT')=0 AND
  HAS_PERMS_BY_NAME('dbo._prisma_migrations','OBJECT','UPDATE')=0 AND
  HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE')=0
 THEN 1 ELSE 0 END;
 REVERT;
 IF @safe<>1 THROW 51000, 'Discovery runtime boundary verification failed', 1;
 COMMIT;
END TRY
BEGIN CATCH
 IF USER_NAME()='app-learntm-prod-runtime' REVERT;
 IF @@TRANCOUNT>0 ROLLBACK;
 THROW;
END CATCH;
