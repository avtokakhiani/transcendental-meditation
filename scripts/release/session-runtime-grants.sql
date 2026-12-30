-- Owner-operated after 20261230000000_user_session_version, including fresh provisioning.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
IF DATABASE_PRINCIPAL_ID(N'learntm_runtime_role') IS NULL
  OR DATABASE_PRINCIPAL_ID(N'app-learntm-prod-runtime') IS NULL
  OR COL_LENGTH(N'dbo.users', N'sessionVersion') IS NULL
  THROW 51000, 'Runtime identity, role or session migration missing', 1;

BEGIN TRY
  BEGIN TRAN;
  GRANT UPDATE ON OBJECT::[dbo].[users] ([sessionVersion]) TO [learntm_runtime_role];
  EXECUTE AS USER = 'app-learntm-prod-runtime';
  DECLARE @safe bit = CASE WHEN
    HAS_PERMS_BY_NAME('dbo.users','OBJECT','UPDATE') = 0
    AND HAS_PERMS_BY_NAME('dbo.users','OBJECT','UPDATE','sessionVersion','COLUMN') = 1
    AND HAS_PERMS_BY_NAME('dbo.users','OBJECT','UPDATE','lastLoginAt','COLUMN') = 1
    AND HAS_PERMS_BY_NAME('dbo.users','OBJECT','UPDATE','updatedAt','COLUMN') = 1
    AND NOT EXISTS (
      SELECT 1 FROM sys.columns
      WHERE object_id = OBJECT_ID('dbo.users')
        AND name NOT IN ('sessionVersion','lastLoginAt','updatedAt')
        AND HAS_PERMS_BY_NAME('dbo.users','OBJECT','UPDATE',name,'COLUMN') = 1
    )
    THEN 1 ELSE 0 END;
  REVERT;
  IF @safe <> 1 THROW 51000, 'Runtime user column permissions failed verification', 1;
  COMMIT;
END TRY
BEGIN CATCH
  IF USER_NAME() = 'app-learntm-prod-runtime' REVERT;
  IF @@TRANCOUNT > 0 ROLLBACK;
  THROW;
END CATCH;
