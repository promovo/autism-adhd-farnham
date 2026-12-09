CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, category TEXT NOT NULL, page TEXT NOT NULL, subject TEXT NOT NULL, details TEXT NOT NULL, priority TEXT NOT NULL CHECK(priority IN ('Normal','Time-sensitive')), status TEXT NOT NULL DEFAULT 'Received' CHECK(status IN ('Received','In progress','Awaiting approval','Completed','Cancelled')), image_ref TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS request_events (id INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT NOT NULL REFERENCES requests(id), created_at TEXT NOT NULL, kind TEXT NOT NULL, actor TEXT NOT NULL, summary TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS request_events_request ON request_events(request_id, id);
CREATE INDEX IF NOT EXISTS requests_created ON requests(created_at DESC);
CREATE TABLE IF NOT EXISTS request_images (request_id TEXT PRIMARY KEY REFERENCES requests(id), filename TEXT NOT NULL, mime TEXT NOT NULL CHECK(mime IN ('image/jpeg','image/png','image/webp')), bytes BLOB NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS login_limits (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS login_limits_expiry ON login_limits(expires);
