-- 安装统计（Cloudflare D1，绑定名 MLB_DB）。
-- 函数首次访问时会自动执行下面的建表语句，这个文件只是留作参考，也可以手动在 D1 控制台里执行。

-- 每个插件每天的安装次数
CREATE TABLE IF NOT EXISTS installs (
  id  TEXT    NOT NULL,
  day TEXT    NOT NULL,            -- UTC 日期，YYYY-MM-DD
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (id, day)
);

-- 去重用：同一个 IP 同一天对同一个插件只计一次。存的是加盐哈希，不存 IP 本身，隔天清理
CREATE TABLE IF NOT EXISTS install_seen (
  h   TEXT PRIMARY KEY,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS install_seen_day ON install_seen (day);

-- ============================================================================
-- 云端同步（同一个 D1 数据库）。函数首次访问时同样会自动建表，这里仅供参考。
-- 每个收藏、每组设置各占一行，写入用「较新者胜」的 upsert，两台设备同时提交也不会互相覆盖。
-- ============================================================================

-- 收藏：一个插件一行。at 是最后修改时间（毫秒），fav：1 已收藏 / 0 已取消（取消记录保留 90 天）
CREATE TABLE IF NOT EXISTS user_favs (
  uid TEXT    NOT NULL,
  id  TEXT    NOT NULL,
  at  INTEGER NOT NULL,
  fav INTEGER NOT NULL,
  PRIMARY KEY (uid, id)
);

-- 设置：外观（lookAt）/ 插件卡片（cardsAt）/ 设置页偏好（panelAt）三组，各一行；val 是该组的 JSON
CREATE TABLE IF NOT EXISTS user_settings (
  uid TEXT    NOT NULL,
  grp TEXT    NOT NULL,
  at  INTEGER NOT NULL,
  val TEXT    NOT NULL,
  PRIMARY KEY (uid, grp)
);

-- 有这一行 = 该用户已处理过「从 KV 迁移」；updated_at 为空 = 还没有任何云端数据
CREATE TABLE IF NOT EXISTS user_meta (
  uid        TEXT PRIMARY KEY,
  updated_at INTEGER
);

-- ============================================================================
-- 账号与登录方式（同一个 D1）。函数第一次用到时会自动建表，这里供手动执行。
-- 不需要搬迁收藏和设置：老用户的账号 ID 就是原来的会话 ID。
-- ============================================================================

CREATE TABLE IF NOT EXISTS accounts (
  id         TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

-- kind：github。subject：GitHub 数字 ID。一个账号每种方式只保留一条。
CREATE TABLE IF NOT EXISTS identities (
  kind       TEXT    NOT NULL,
  subject    TEXT    NOT NULL,
  account_id TEXT    NOT NULL,
  label      TEXT    NOT NULL DEFAULT '',
  name       TEXT    NOT NULL DEFAULT '',
  email      TEXT    NOT NULL DEFAULT '',
  picture    TEXT    NOT NULL DEFAULT '',
  linked_at  INTEGER NOT NULL,
  PRIMARY KEY (kind, subject)
);
CREATE UNIQUE INDEX IF NOT EXISTS identities_one_kind ON identities (account_id, kind);

-- 绑定冲突时的一次性确认，大约 5 分钟。确认或过期之后就没有用了。
CREATE TABLE IF NOT EXISTS pending_conflicts (
  jti              TEXT PRIMARY KEY,
  account_id       TEXT    NOT NULL,
  other_account_id TEXT    NOT NULL,
  kind             TEXT    NOT NULL,
  subject          TEXT    NOT NULL,
  label            TEXT    NOT NULL DEFAULT '',
  name             TEXT    NOT NULL DEFAULT '',
  email            TEXT    NOT NULL DEFAULT '',
  picture          TEXT    NOT NULL DEFAULT '',
  exp              INTEGER NOT NULL
);

-- 确认注销过的账号。旧会话 Cookie 碰到这里就失效，避免继续读到已删除的数据。
CREATE TABLE IF NOT EXISTS deleted_accounts (
  id         TEXT PRIMARY KEY,
  deleted_at INTEGER NOT NULL
);

-- 会话代数。抬高之后，sv 更小或没有 sv 的登录 Cookie 全部失效。函数第一次用到时会自动建表。
CREATE TABLE IF NOT EXISTS session_epochs (
  id    TEXT PRIMARY KEY,
  epoch INTEGER NOT NULL
);

-- 单独退出的会话。expires_at 过后可以删。函数第一次用到时会自动建表。
CREATE TABLE IF NOT EXISTS revoked_sessions (
  sid        TEXT PRIMARY KEY,
  account_id TEXT    NOT NULL,
  expires_at INTEGER NOT NULL
);

-- 通行密钥挑战。只放在 D1，用 DELETE … RETURNING 一次性消费。
CREATE TABLE IF NOT EXISTS passkey_challenges (
  challenge TEXT PRIMARY KEY,
  kind      TEXT NOT NULL,
  user_id   TEXT NOT NULL DEFAULT '',
  exp       INTEGER NOT NULL
);

-- 通行密钥 credential ID 占位。删除时先删这一行，再删 KV。
-- KV 记录已经不在、且 created_at 超过一分钟时，注册会按 created_at 条件更新来接管，避免 ID 永久占死。
CREATE TABLE IF NOT EXISTS passkey_credential_claims (
  credential_id TEXT PRIMARY KEY,
  user_id       TEXT    NOT NULL,
  created_at    INTEGER NOT NULL
);

-- 账号注销冷静期。user_id 主键保证同一账号只有一条申请。时间为 Unix 毫秒。
-- 函数第一次用到时会自动建表。已取消或已完成的记录保留约 30 天后删除。
-- deleted_accounts 仍保留，用来让旧登录 Cookie 失效，里面没有个人资料。
CREATE TABLE IF NOT EXISTS account_deletions (
  user_id      TEXT PRIMARY KEY,
  status       TEXT    NOT NULL, -- pending / purging / cancelled / completed
  requested_at INTEGER, -- pending 时必有；取消后清空
  scheduled_at INTEGER, -- pending 时必有；取消后清空
  cancelled_at INTEGER,
  completed_at INTEGER,
  lease_until  INTEGER NOT NULL DEFAULT 0,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS account_deletions_due ON account_deletions (status, scheduled_at);

-- 注销状态页的一次性票据。取消或继续注销时用 DELETE … RETURNING 消费。exp 是 Unix 秒。
CREATE TABLE IF NOT EXISTS deletion_tickets (
  jti        TEXT PRIMARY KEY,
  user_id    TEXT    NOT NULL,
  exp        INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- 接口限流计数。窗口过了就没用了，函数第一次用到时会自动建表。
CREATE TABLE IF NOT EXISTS rate_limits (
  k   TEXT    NOT NULL,
  win INTEGER NOT NULL,
  n   INTEGER NOT NULL,
  PRIMARY KEY (k, win)
);

-- 账号密码登录凭证（仅作为已登录账号的补充登录方式）。一个账号最多一条，用户名全局唯一（小写）。
CREATE TABLE IF NOT EXISTS password_credentials (
  account_id TEXT PRIMARY KEY,
  username   TEXT NOT NULL UNIQUE,
  login      TEXT NOT NULL DEFAULT '',
  salt       TEXT NOT NULL,
  hash       TEXT NOT NULL,
  iterations INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- TOTP 两步验证密钥（AES-GCM 加密存放）及一次性恢复码哈希。函数第一次用到时会自动建表。
CREATE TABLE IF NOT EXISTS totp_credentials (
  account_id TEXT PRIMARY KEY,
  secret     TEXT NOT NULL,
  enabled    INTEGER NOT NULL DEFAULT 0,
  last_step  INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS totp_recovery_codes (
  account_id TEXT NOT NULL,
  code_hash  TEXT NOT NULL,
  used_at    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (account_id, code_hash)
);
