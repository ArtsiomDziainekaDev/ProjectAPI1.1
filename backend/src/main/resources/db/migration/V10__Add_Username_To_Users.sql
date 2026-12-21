ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50);

UPDATE users
SET username = split_part(email, '@', 1)
WHERE username IS NULL OR btrim(username) = '';

UPDATE users u
SET username = left(u.username, 40) || '_' || u.id
WHERE EXISTS (
    SELECT 1
    FROM users other
    WHERE other.username = u.username
      AND other.id < u.id
);

ALTER TABLE users ALTER COLUMN username SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_users_username ON users (username);
