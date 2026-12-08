BEGIN TRY

BEGIN TRAN;

ALTER TABLE [dbo].[book_pages] DROP CONSTRAINT [book_pages_status_df];
ALTER TABLE [dbo].[book_pages] ADD CONSTRAINT [book_pages_status_df] DEFAULT 'draft' FOR [status];

-- AlterTable
ALTER TABLE [dbo].[books] ADD [draftRevisionBookId] UNIQUEIDENTIFIER,
[draftRevisionId] UNIQUEIDENTIFIER,
[nextPageNumber] INT NOT NULL CONSTRAINT [books_nextPageNumber_df] DEFAULT 1,
[publishedRevisionBookId] UNIQUEIDENTIFIER,
[publishedRevisionId] UNIQUEIDENTIFIER,
[version] INT NOT NULL CONSTRAINT [books_version_df] DEFAULT 0;

-- AlterTable
ALTER TABLE [dbo].[book_pages] ADD [draftRevisionId] UNIQUEIDENTIFIER,
[draftRevisionPageId] UNIQUEIDENTIFIER,
[position] INT NOT NULL CONSTRAINT [book_pages_position_df] DEFAULT 0,
[publishedAt] DATETIME2,
[publishedRevisionId] UNIQUEIDENTIFIER,
[publishedRevisionPageId] UNIQUEIDENTIFIER,
[version] INT NOT NULL CONSTRAINT [book_pages_version_df] DEFAULT 0;

-- CreateTable
CREATE TABLE [dbo].[book_revisions] (
    [id] UNIQUEIDENTIFIER NOT NULL,
    [bookId] UNIQUEIDENTIFIER NOT NULL,
    [number] INT NOT NULL,
    [data] NVARCHAR(max) NOT NULL,
    [createdById] UNIQUEIDENTIFIER,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [book_revisions_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [book_revisions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [book_revisions_bookId_number_key] UNIQUE NONCLUSTERED ([bookId],[number]),
    CONSTRAINT [book_revisions_bookId_id_key] UNIQUE NONCLUSTERED ([bookId],[id])
);

-- CreateTable
CREATE TABLE [dbo].[book_page_revisions] (
    [id] UNIQUEIDENTIFIER NOT NULL,
    [pageId] UNIQUEIDENTIFIER NOT NULL,
    [number] INT NOT NULL,
    [data] NVARCHAR(max) NOT NULL,
    [createdById] UNIQUEIDENTIFIER,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [book_page_revisions_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [book_page_revisions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [book_page_revisions_pageId_number_key] UNIQUE NONCLUSTERED ([pageId],[number]),
    CONSTRAINT [book_page_revisions_pageId_id_key] UNIQUE NONCLUSTERED ([pageId],[id])
);

-- CreateTable
CREATE TABLE [dbo].[book_slug_aliases] (
    [slug] NVARCHAR(120) NOT NULL,
    [bookId] UNIQUEIDENTIFIER NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [book_slug_aliases_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [book_slug_aliases_pkey] PRIMARY KEY CLUSTERED ([slug])
);

-- AddForeignKey
ALTER TABLE [dbo].[books] ADD CONSTRAINT [books_draftRevisionBookId_draftRevisionId_fkey] FOREIGN KEY ([draftRevisionBookId], [draftRevisionId]) REFERENCES [dbo].[book_revisions]([bookId],[id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[books] ADD CONSTRAINT [books_publishedRevisionBookId_publishedRevisionId_fkey] FOREIGN KEY ([publishedRevisionBookId], [publishedRevisionId]) REFERENCES [dbo].[book_revisions]([bookId],[id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[book_pages] ADD CONSTRAINT [book_pages_draftRevisionPageId_draftRevisionId_fkey] FOREIGN KEY ([draftRevisionPageId], [draftRevisionId]) REFERENCES [dbo].[book_page_revisions]([pageId],[id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[book_pages] ADD CONSTRAINT [book_pages_publishedRevisionPageId_publishedRevisionId_fkey] FOREIGN KEY ([publishedRevisionPageId], [publishedRevisionId]) REFERENCES [dbo].[book_page_revisions]([pageId],[id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[book_revisions] ADD CONSTRAINT [book_revisions_bookId_fkey] FOREIGN KEY ([bookId]) REFERENCES [dbo].[books]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[book_page_revisions] ADD CONSTRAINT [book_page_revisions_pageId_fkey] FOREIGN KEY ([pageId]) REFERENCES [dbo].[book_pages]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[book_slug_aliases] ADD CONSTRAINT [book_slug_aliases_bookId_fkey] FOREIGN KEY ([bookId]) REFERENCES [dbo].[books]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;


-- New columns must be compiled after ALTER TABLE in SQL Server.
EXEC sp_executesql N'-- Preserve legacy content and status as immutable initial revisions; numbers remain permanent identities.
UPDATE [dbo].[book_pages] SET [position]=[number];
UPDATE b SET [nextPageNumber]=COALESCE((SELECT MAX(p.[number])+1 FROM [dbo].[book_pages] p WHERE p.[bookId]=b.[id]),1) FROM [dbo].[books] b;
INSERT INTO [dbo].[book_revisions] ([id],[bookId],[number],[data])
SELECT NEWID(),b.[id],1,(SELECT b.[title],b.[slug],b.[author],b.[description],b.[coverImageUrl],
 CAST(NULL AS NVARCHAR(300)) [seoTitle],CAST(NULL AS NVARCHAR(2000)) [seoDescription],CAST(NULL AS NVARCHAR(2048)) [socialImageUrl],
 JSON_QUERY(CONCAT(''['',STUFF((SELECT '',''+CAST(p.[number] AS VARCHAR(20)) FROM [dbo].[book_pages] p WHERE p.[bookId]=b.[id] ORDER BY p.[number] FOR XML PATH(''''),TYPE).value(''.'',''NVARCHAR(MAX)''),1,1,''''),'']'')) [pageOrder]
 FOR JSON PATH,WITHOUT_ARRAY_WRAPPER,INCLUDE_NULL_VALUES) FROM [dbo].[books] b;
UPDATE b SET [version]=1,[draftRevisionId]=r.[id],[draftRevisionBookId]=b.[id],
 [publishedRevisionId]=CASE WHEN b.[status]=''published'' THEN r.[id] END,[publishedRevisionBookId]=CASE WHEN b.[status]=''published'' THEN b.[id] END
 FROM [dbo].[books] b JOIN [dbo].[book_revisions] r ON r.[bookId]=b.[id];
INSERT INTO [dbo].[book_page_revisions] ([id],[pageId],[number],[data])
SELECT NEWID(),p.[id],1,(SELECT p.[title],p.[content],p.[contentFormat],
 CAST(NULL AS NVARCHAR(300)) [seoTitle],CAST(NULL AS NVARCHAR(2000)) [seoDescription],CAST(NULL AS NVARCHAR(2048)) [socialImageUrl]
 FOR JSON PATH,WITHOUT_ARRAY_WRAPPER,INCLUDE_NULL_VALUES) FROM [dbo].[book_pages] p;
UPDATE p SET [version]=1,[draftRevisionId]=r.[id],[draftRevisionPageId]=p.[id],
 [publishedRevisionId]=CASE WHEN p.[status]=''published'' THEN r.[id] END,[publishedRevisionPageId]=CASE WHEN p.[status]=''published'' THEN p.[id] END,
 [publishedAt]=CASE WHEN p.[status]=''published'' THEN p.[createdAt] END FROM [dbo].[book_pages] p JOIN [dbo].[book_page_revisions] r ON r.[pageId]=p.[id];
ALTER TABLE [dbo].[book_revisions] ADD CONSTRAINT [book_revisions_json] CHECK (ISJSON([data])=1);
ALTER TABLE [dbo].[book_page_revisions] ADD CONSTRAINT [book_page_revisions_json] CHECK (ISJSON([data])=1);
ALTER TABLE [dbo].[books] ADD CONSTRAINT [books_revision_ownership] CHECK (
 (([draftRevisionId] IS NULL AND [draftRevisionBookId] IS NULL) OR ([draftRevisionId] IS NOT NULL AND [draftRevisionBookId] IS NOT NULL AND [draftRevisionBookId]=[id])) AND
 (([publishedRevisionId] IS NULL AND [publishedRevisionBookId] IS NULL) OR ([publishedRevisionId] IS NOT NULL AND [publishedRevisionBookId] IS NOT NULL AND [publishedRevisionBookId]=[id])) AND
 ([status]<>''published'' OR [publishedRevisionId] IS NOT NULL) AND [nextPageNumber]>0 AND [version]>=0);
ALTER TABLE [dbo].[book_pages] ADD CONSTRAINT [book_pages_revision_ownership] CHECK (
 (([draftRevisionId] IS NULL AND [draftRevisionPageId] IS NULL) OR ([draftRevisionId] IS NOT NULL AND [draftRevisionPageId] IS NOT NULL AND [draftRevisionPageId]=[id])) AND
 (([publishedRevisionId] IS NULL AND [publishedRevisionPageId] IS NULL) OR ([publishedRevisionId] IS NOT NULL AND [publishedRevisionPageId] IS NOT NULL AND [publishedRevisionPageId]=[id])) AND
 ([status]<>''published'' OR [publishedRevisionId] IS NOT NULL) AND [position]>0 AND [number]>0 AND [version]>=0);
';

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
