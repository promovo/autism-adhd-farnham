-- Track how a setup session started, without storing any raw auth tokens.
ALTER TABLE account_setup_sessions ADD COLUMN setup_kind TEXT NOT NULL DEFAULT 'unknown'
  CHECK(setup_kind IN ('invite','recovery','unknown'));
