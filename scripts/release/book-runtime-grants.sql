-- Existing Entra database-owner operator only, after the three 7 December migrations.
-- Prepared for approval; not a startup hook and not executed by release preparation.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL
  OR DATABASE_PRINCIPAL_ID(N'app-learntm-prod-runtime') IS NULL
  THROW 51000, 'Existing runtime identity/role missing', 1;
IF OBJECT_ID(N'dbo.book_revisions', N'U') IS NULL
  OR OBJECT_ID(N'dbo.book_page_revisions', N'U') IS NULL
  OR OBJECT_ID(N'dbo.book_slug_aliases', N'U') IS NULL
  THROW 51000, 'Book publishing migration missing', 1;
BEGIN TRY
BEGIN TRAN;
-- Match the existing article revision/alias grants: history is append-only.
GRANT SELECT, INSERT ON OBJECT::[dbo].[book_revisions] TO [learntm_runtime_role];
GRANT SELECT, INSERT ON OBJECT::[dbo].[book_page_revisions] TO [learntm_runtime_role];
GRANT SELECT, INSERT ON OBJECT::[dbo].[book_slug_aliases] TO [learntm_runtime_role];
EXECUTE AS USER = 'app-learntm-prod-runtime';
DECLARE @safe bit = CASE WHEN
  HAS_PERMS_BY_NAME('dbo.book_revisions', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.book_revisions', 'OBJECT', 'INSERT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.book_page_revisions', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.book_page_revisions', 'OBJECT', 'INSERT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.book_slug_aliases', 'OBJECT', 'SELECT') = 1 AND
  HAS_PERMS_BY_NAME('dbo.book_slug_aliases', 'OBJECT', 'INSERT') = 1 AND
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
