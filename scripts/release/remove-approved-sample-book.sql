-- One-time owner-approved sample content only. Run by the existing database owner
-- after migrations, with web/admin/worker writes paused and a recovery point retained.
-- No media deletion. Do not substitute a broad DELETE or seed/reset operation.
SET XACT_ABORT ON;
IF DB_NAME() <> N'learntm' OR CONVERT(int, SERVERPROPERTY('EngineEdition')) <> 5
  THROW 51000, 'Wrong production database', 1;
DECLARE @bookId uniqueidentifier = '6f0de973-63d0-4f9a-96f2-4dd4566831de';
BEGIN TRY
BEGIN TRAN;
IF NOT EXISTS (SELECT 1 FROM dbo.books WITH (UPDLOCK,HOLDLOCK)
  WHERE id = @bookId AND slug = N'simshvidis-gza' AND title = N'სიმშვიდის გზა' AND version = 1)
  THROW 51000, 'Reviewed sample book missing or changed; reconcile before deletion', 1;
IF (SELECT COUNT(*) FROM dbo.book_pages WHERE bookId = @bookId) <> 7
  OR EXISTS (SELECT 1 FROM dbo.book_pages WHERE bookId = @bookId AND version <> 1)
  THROW 51000, 'Reviewed sample chapters changed; reconcile before deletion', 1;
-- Remove only this sample selection; future and unrelated selections are untouched.
UPDATE dbo.homepage_settings SET featuredBookId = NULL WHERE featuredBookId = @bookId;
-- Clear circular revision pointers before the existing parent-delete cascades.
UPDATE dbo.book_pages SET status = N'draft', draftRevisionId = NULL,
  draftRevisionPageId = NULL, publishedRevisionId = NULL, publishedRevisionPageId = NULL
  WHERE bookId = @bookId;
UPDATE dbo.books SET status = N'draft', draftRevisionId = NULL,
  draftRevisionBookId = NULL, publishedRevisionId = NULL, publishedRevisionBookId = NULL
  WHERE id = @bookId;
DELETE FROM dbo.books WHERE id = @bookId;
IF @@ROWCOUNT <> 1 THROW 51000, 'Unexpected sample-book deletion count', 1;
IF EXISTS (SELECT 1 FROM dbo.book_pages WHERE bookId = @bookId)
  OR EXISTS (SELECT 1 FROM dbo.book_revisions WHERE bookId = @bookId)
  OR EXISTS (SELECT 1 FROM dbo.book_slug_aliases WHERE bookId = @bookId)
  THROW 51000, 'Sample cleanup incomplete', 1;
COMMIT TRAN;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRAN;
THROW;
END CATCH
