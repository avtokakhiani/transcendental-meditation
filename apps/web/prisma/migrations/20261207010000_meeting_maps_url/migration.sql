-- Preserve existing meetings and their address-based Maps destinations; no backfill.
ALTER TABLE [dbo].[introductory_meetings] ADD [mapsUrl] NVARCHAR(2000) NULL;
