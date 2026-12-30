ALTER TABLE [dbo].[users] ADD [sessionVersion] INT NOT NULL
    CONSTRAINT [users_sessionVersion_df] DEFAULT 0 WITH VALUES;
