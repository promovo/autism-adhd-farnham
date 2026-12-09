ALTER TABLE requests ADD COLUMN review_url TEXT NOT NULL DEFAULT '';
ALTER TABLE requests ADD COLUMN review_note TEXT NOT NULL DEFAULT '';
ALTER TABLE requests ADD COLUMN review_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE requests ADD COLUMN approved_at TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS mail_records (id INTEGER PRIMARY KEY AUTOINCREMENT,request_id TEXT NOT NULL REFERENCES requests(id),occurred_at TEXT NOT NULL,recorded_at TEXT NOT NULL,direction TEXT NOT NULL CHECK(direction IN ('Outgoing','Incoming')),address TEXT NOT NULL,subject TEXT NOT NULL,evidence_ref TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mail_records_request ON mail_records(request_id,id);
