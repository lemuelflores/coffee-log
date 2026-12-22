CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, emailVerified INTEGER NOT NULL DEFAULT 0, image TEXT, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL);
CREATE TABLE session (id TEXT PRIMARY KEY, expiresAt TEXT NOT NULL, token TEXT NOT NULL UNIQUE, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, ipAddress TEXT, userAgent TEXT, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE);
CREATE INDEX session_user_id ON session(userId);
CREATE TABLE account (id TEXT PRIMARY KEY, accountId TEXT NOT NULL, providerId TEXT NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, accessToken TEXT, refreshToken TEXT, idToken TEXT, accessTokenExpiresAt TEXT, refreshTokenExpiresAt TEXT, scope TEXT, password TEXT, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL);
CREATE INDEX account_user_id ON account(userId);
CREATE TABLE verification (id TEXT PRIMARY KEY, identifier TEXT NOT NULL, value TEXT NOT NULL, expiresAt TEXT NOT NULL, createdAt TEXT, updatedAt TEXT);

CREATE TABLE beans (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, roaster TEXT, origin TEXT, process TEXT, roast_date TEXT, roast_level TEXT, flavor TEXT, notes TEXT, rating REAL CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5)), updated_at TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX beans_user_cursor ON beans(user_id, updated_at, id);
CREATE TABLE grinders (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, brand TEXT, type TEXT NOT NULL, burr TEXT NOT NULL, updated_at TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX grinders_user_cursor ON grinders(user_id, updated_at, id);
CREATE TABLE brew_methods (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, description TEXT, is_default INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX brew_methods_user_cursor ON brew_methods(user_id, updated_at, id);
CREATE TABLE brews (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL, bean_id TEXT NOT NULL, method_id TEXT NOT NULL, dose REAL NOT NULL, yield REAL NOT NULL, time REAL NOT NULL, grinder_id TEXT, grind_setting TEXT, temperature REAL, bloom_time REAL, notes TEXT, rating REAL, sweetness REAL, bitterness REAL, acidity REAL, body REAL, updated_at TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX brews_user_cursor ON brews(user_id, updated_at, id);
