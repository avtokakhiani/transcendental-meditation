-- Prepared data reconciliation; execute only with separately approved release/data change.
-- One-time data correction only; application category management remains dynamic.
-- Keep all articles, revisions, old category IDs and historical URL aliases.
SET XACT_ABORT ON;
IF DB_NAME()<>N'learntm' OR CONVERT(int,SERVERPROPERTY('EngineEdition'))<>5
 THROW 51000,'Wrong production database',1;
BEGIN TRY
 BEGIN TRAN;
 SELECT id FROM dbo.article_categories WITH (UPDLOCK,HOLDLOCK) ORDER BY id;
 -- Stop if categories were added/renamed since this six-category review. Never
 -- silently retire a new administrator-created category by rerunning this sidecar.
 IF EXISTS(SELECT 1 FROM dbo.article_categories WHERE name NOT IN
  (N'მედიტაცია',N'ცნობიერება',N'აიურვედა',N'ვასტუ',N'ფსიქიკური ჯანმრთელობა',N'ჯანმრთელობა'))
  THROW 51000,'Unreviewed category changes; reconcile the data plan before execution',1;
 DECLARE @approved TABLE(name nvarchar(150),slug varchar(120),position int);
 INSERT @approved VALUES(N'მედიტაცია','meditatsia',0),(N'ცნობიერება','tsnobiereba',1),(N'აიურვედა','aiurveda',2),(N'ვასტუ','vastu',3);
 DECLARE @keep TABLE(id uniqueidentifier PRIMARY KEY);
 INSERT @keep SELECT id FROM (SELECT c.id,ROW_NUMBER() OVER(PARTITION BY c.name ORDER BY c.isActive DESC,c.id) n
 FROM dbo.article_categories c JOIN @approved a ON a.name=c.name) chosen WHERE n=1;
 UPDATE c SET position=a.position,isActive=1,isPublic=1,noindex=CASE WHEN NULLIF(c.description,N'') IS NULL THEN 1 ELSE c.noindex END,version=version+1
 FROM dbo.article_categories c JOIN @keep k ON k.id=c.id JOIN @approved a ON a.name=c.name
 WHERE c.position<>a.position OR c.isActive=0 OR c.isPublic=0 OR (NULLIF(c.description,N'') IS NULL AND c.noindex=0);
 DECLARE @new TABLE(id uniqueidentifier);
 INSERT dbo.article_categories(id,name,slug,position,isActive,isPublic,noindex,version)
 OUTPUT inserted.id INTO @new
 SELECT NEWID(),a.name,a.slug,a.position,1,1,1,0 FROM @approved a
 WHERE NOT EXISTS(SELECT 1 FROM dbo.article_categories c JOIN @keep k ON k.id=c.id WHERE c.name=a.name);
 INSERT @keep SELECT id FROM @new;
 UPDATE dbo.article_categories SET isActive=0,isPublic=0,noindex=1,version=version+1
 WHERE id NOT IN(SELECT id FROM @keep) AND (isActive=1 OR isPublic=1);
 IF (SELECT COUNT(*) FROM dbo.article_categories WHERE isActive=1)<>4 THROW 51000,'Expected four active categories',1;
 COMMIT;
END TRY
BEGIN CATCH
 IF @@TRANCOUNT>0 ROLLBACK;
 THROW;
END CATCH;
