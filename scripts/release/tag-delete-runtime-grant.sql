-- Prepared only: production execution requires explicit owner approval.
SET XACT_ABORT ON;
IF DB_NAME()<>N'learntm' OR CONVERT(int,SERVERPROPERTY('EngineEdition'))<>5
 THROW 51000,'Wrong production database',1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL OR OBJECT_ID(N'dbo.editorial_tags',N'U') IS NULL
 THROW 51000,'Existing role or table missing',1;
BEGIN TRY
 BEGIN TRAN;
 GRANT DELETE ON OBJECT::dbo.editorial_tags TO learntm_runtime_role;
 EXECUTE AS USER='app-learntm-prod-runtime';
 DECLARE @safe bit=CASE WHEN HAS_PERMS_BY_NAME('dbo.editorial_tags','OBJECT','DELETE')=1
 AND HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE')=0
 AND HAS_PERMS_BY_NAME('dbo._prisma_migrations','OBJECT','SELECT')=0 THEN 1 ELSE 0 END;
 REVERT;
 IF @safe<>1 THROW 51000,'Runtime tag deletion boundary verification failed',1;
 COMMIT;
END TRY
BEGIN CATCH
 IF USER_NAME()='app-learntm-prod-runtime' REVERT;
 IF @@TRANCOUNT>0 ROLLBACK;
 THROW;
END CATCH;
-- Rollback permission only: REVOKE DELETE ON OBJECT::dbo.editorial_tags FROM learntm_runtime_role;
