import type { CodeStore, StoredCode } from "./verification";

/** 認証コードを D1 の email_verification_codes テーブルに保存する */
export class D1CodeStore implements CodeStore {
  constructor(private readonly db: D1Database) {}

  async get(email: string): Promise<StoredCode | null> {
    const row = await this.db
      .prepare(
        "SELECT code_hash, sent_at, expires_at FROM email_verification_codes WHERE email = ?1",
      )
      .bind(email)
      .first<{ code_hash: string; sent_at: number; expires_at: number }>();
    return row
      ? {
          codeHash: row.code_hash,
          sentAt: row.sent_at,
          expiresAt: row.expires_at,
        }
      : null;
  }

  async save(email: string, code: StoredCode): Promise<void> {
    await this.db.batch([
      // 登録を途中でやめた人の期限切れのコードを、ついでに片付ける
      this.db
        .prepare("DELETE FROM email_verification_codes WHERE expires_at <= ?1")
        .bind(code.sentAt),
      this.db
        .prepare(
          `INSERT INTO email_verification_codes (email, code_hash, sent_at, expires_at, attempts)
           VALUES (?1, ?2, ?3, ?4, 0)
           ON CONFLICT (email) DO UPDATE SET
             code_hash = excluded.code_hash,
             sent_at = excluded.sent_at,
             expires_at = excluded.expires_at,
             attempts = 0`,
        )
        .bind(email, code.codeHash, code.sentAt, code.expiresAt),
    ]);
  }

  async consumeAttempt(
    email: string,
    now: number,
    maxAttempts: number,
  ): Promise<string | null> {
    const row = await this.db
      .prepare(
        `UPDATE email_verification_codes SET attempts = attempts + 1
         WHERE email = ?1 AND expires_at > ?2 AND attempts < ?3
         RETURNING code_hash`,
      )
      .bind(email, now, maxAttempts)
      .first<{ code_hash: string }>();
    return row?.code_hash ?? null;
  }

  async delete(email: string): Promise<void> {
    await this.db
      .prepare("DELETE FROM email_verification_codes WHERE email = ?1")
      .bind(email)
      .run();
  }
}
