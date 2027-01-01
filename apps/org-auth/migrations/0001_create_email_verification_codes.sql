-- アカウント登録時の、連絡用メールアドレスの認証コード
-- 認証コードそのものは保存せず、メールアドレスと合わせたハッシュを保存する
CREATE TABLE email_verification_codes (
    -- 前後の空白を除き、小文字にそろえたメールアドレス
    email TEXT PRIMARY KEY,
    code_hash TEXT NOT NULL,
    -- いずれも UNIX 時間(ミリ秒)
    sent_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0
);
