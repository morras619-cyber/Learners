-- Runs once, the first time the Postgres container starts with an empty volume.
-- A separate database for automated tests, so tests never touch your dev data.
CREATE DATABASE learners_test OWNER learners;
