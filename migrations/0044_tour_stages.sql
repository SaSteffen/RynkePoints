-- Feature 051: the stage a tour day rides (data-model.md). Adds two nullable
-- columns only, so the release before keeps working (it ignores them). Set only
-- on tour days, only by an administrator; the stage's name is derived, not stored.
ALTER TABLE team_events ADD COLUMN stage_town TEXT
	CHECK (stage_town IS NULL OR length(stage_town) BETWEEN 1 AND 60);

ALTER TABLE team_events ADD COLUMN stage_km INTEGER
	CHECK (stage_km IS NULL OR stage_km > 0);
