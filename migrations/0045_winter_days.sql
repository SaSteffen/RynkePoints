-- The winter categories' own days (feature 013, Clarifications 2026-12-11):
-- [date, ...] per day with an outdoor ride of at least 2 km that meets every
-- rule but the pause rule, sorted. Derived data like the rest of the row,
-- worked out again by `summaryOf` and deleted with the rider. Winter readers
-- use rows of version 6; the daily job raises every row to it. The previously
-- deployed code names the column nowhere, so it keeps working.
ALTER TABLE rider_summaries ADD COLUMN winter_days TEXT NOT NULL DEFAULT '[]';
