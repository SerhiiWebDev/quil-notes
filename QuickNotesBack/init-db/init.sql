-- init-db/init.sql
-- create user and database
CREATE USER quicknotes_user WITH PASSWORD 'password';
CREATE DATABASE quicknotes OWNER quicknotes_user;
GRANT ALL PRIVILEGES ON DATABASE quicknotes TO quicknotes_user;

-- connect to new database
\c quicknotes;

-- grant all privileges on schema public to quicknotes_user
GRANT ALL ON SCHEMA public TO quicknotes_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO quicknotes_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO quicknotes_user;

-- set default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO quicknotes_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO quicknotes_user;