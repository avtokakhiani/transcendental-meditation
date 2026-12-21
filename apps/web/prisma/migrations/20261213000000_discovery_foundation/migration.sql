BEGIN TRY

BEGIN TRAN;

-- AlterTable
ALTER TABLE [dbo].[posts] ADD [publicModifiedAt] DATETIME2;

-- AlterTable
ALTER TABLE [dbo].[books] ADD [publicModifiedAt] DATETIME2;

-- AlterTable
ALTER TABLE [dbo].[book_pages] ADD [publicModifiedAt] DATETIME2;

-- CreateTable
CREATE TABLE [dbo].[contributors] (
    [id] UNIQUEIDENTIFIER NOT NULL,
    [name] NVARCHAR(201) NOT NULL,
    [teacherId] UNIQUEIDENTIFIER,
    [description] NVARCHAR(2000),
    [publicUrl] NVARCHAR(1000),
    [isActive] BIT NOT NULL CONSTRAINT [contributors_isActive_df] DEFAULT 1,
    [version] INT NOT NULL CONSTRAINT [contributors_version_df] DEFAULT 0,
    CONSTRAINT [contributors_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[article_categories] (
    [id] UNIQUEIDENTIFIER NOT NULL,
    [name] NVARCHAR(150) NOT NULL,
    [slug] VARCHAR(120) NOT NULL,
    [description] NVARCHAR(2000),
    [position] INT NOT NULL CONSTRAINT [article_categories_position_df] DEFAULT 0,
    [isActive] BIT NOT NULL CONSTRAINT [article_categories_isActive_df] DEFAULT 1,
    [isPublic] BIT NOT NULL CONSTRAINT [article_categories_isPublic_df] DEFAULT 0,
    [noindex] BIT NOT NULL CONSTRAINT [article_categories_noindex_df] DEFAULT 1,
    [seoTitle] NVARCHAR(300),
    [seoDescription] NVARCHAR(2000),
    [version] INT NOT NULL CONSTRAINT [article_categories_version_df] DEFAULT 0,
    [publicModifiedAt] DATETIME2,
    CONSTRAINT [article_categories_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [article_categories_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[article_category_aliases] (
    [slug] VARCHAR(120) NOT NULL,
    [categoryId] UNIQUEIDENTIFIER NOT NULL,
    CONSTRAINT [article_category_aliases_pkey] PRIMARY KEY CLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[editorial_tags] (
    [id] UNIQUEIDENTIFIER NOT NULL,
    [name] NVARCHAR(120) NOT NULL,
    [normalized] NVARCHAR(120) NOT NULL,
    [mergedIntoId] UNIQUEIDENTIFIER,
    [version] INT NOT NULL CONSTRAINT [editorial_tags_version_df] DEFAULT 0,
    CONSTRAINT [editorial_tags_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [editorial_tags_normalized_key] UNIQUE NONCLUSTERED ([normalized])
);

-- CreateTable
CREATE TABLE [dbo].[indexnow_jobs] (
    [url] NVARCHAR(450) NOT NULL,
    [generation] INT NOT NULL CONSTRAINT [indexnow_jobs_generation_df] DEFAULT 1,
    [state] VARCHAR(20) NOT NULL CONSTRAINT [indexnow_jobs_state_df] DEFAULT 'pending',
    [attempts] INT NOT NULL CONSTRAINT [indexnow_jobs_attempts_df] DEFAULT 0,
    [dueAt] DATETIME2 NOT NULL CONSTRAINT [indexnow_jobs_dueAt_df] DEFAULT CURRENT_TIMESTAMP,
    [leaseUntil] DATETIME2,
    [lastStatus] INT,
    [updatedAt] DATETIME2 NOT NULL CONSTRAINT [indexnow_jobs_updatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [indexnow_jobs_pkey] PRIMARY KEY CLUSTERED ([url])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [article_category_aliases_categoryId_idx] ON [dbo].[article_category_aliases]([categoryId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [indexnow_jobs_state_dueAt_idx] ON [dbo].[indexnow_jobs]([state], [dueAt]);

-- AddForeignKey
ALTER TABLE [dbo].[article_category_aliases] ADD CONSTRAINT [article_category_aliases_categoryId_fkey] FOREIGN KEY ([categoryId]) REFERENCES [dbo].[article_categories]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- SQL Server permits only one NULL in an ordinary UNIQUE constraint.
CREATE UNIQUE INDEX [contributors_teacherId_filtered] ON [dbo].[contributors]([teacherId]) WHERE [teacherId] IS NOT NULL;
-- Preserve existing category labels without assigning a new educational meaning.
INSERT INTO [dbo].[article_categories] ([id],[name],[slug])
SELECT NEWID(),[category],'category-'+LOWER(REPLACE(CONVERT(varchar(36),NEWID()),'-',''))
FROM (SELECT DISTINCT [category] FROM [dbo].[post_revisions] WHERE [category] IS NOT NULL AND LTRIM(RTRIM([category]))<>'') AS existing;
INSERT INTO [dbo].[article_categories] ([id],[name],[slug],[position])
SELECT NEWID(),x.name,x.slug,x.position FROM (VALUES (N'მედიტაცია','meditatsia',1),(N'ცნობიერება','tsnobiereba',2),(N'აიურვედა','aiurveda',3),(N'ვასტუ','vastu',4)) x(name,slug,position)
WHERE NOT EXISTS (SELECT 1 FROM [dbo].[article_categories] c WHERE c.name=x.name);
-- Names/teacher identities are factual existing data; biographies are not generated.
INSERT INTO [dbo].[contributors] ([id],[name],[teacherId]) SELECT NEWID(),[fullName],[id] FROM [dbo].[teachers];
COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
