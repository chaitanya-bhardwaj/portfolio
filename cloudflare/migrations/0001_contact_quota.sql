CREATE TABLE IF NOT EXISTS contact_attempts (
  ip TEXT NOT NULL,
  email TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS contact_attempts_at ON contact_attempts(at);
CREATE INDEX IF NOT EXISTS contact_attempts_ip ON contact_attempts(ip, at);
CREATE INDEX IF NOT EXISTS contact_attempts_email ON contact_attempts(email, at);
