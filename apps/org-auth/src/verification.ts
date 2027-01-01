/**
 * アカウント登録時の、連絡用メールアドレスの認証コード。
 * 保存先とメールの送信方法には依存せず、CodeStore と Mailer を通して扱う。
 */

/** 認証コードの桁数 */
export const CODE_LENGTH = 6;
/** 認証コードの有効期限 */
export const CODE_TTL_MS = 10 * 60_000;
/** 同じメールアドレスへ再び送信できるまでの間隔。画面の再送ボタンの無効化時間と同じ */
export const RESEND_COOLDOWN_MS = 60_000;
/** 1 つの認証コードで確認を試せる回数。超えたら期限切れとして扱う */
export const MAX_ATTEMPTS = 5;

export type StoredCode = {
  codeHash: string;
  sentAt: number;
  expiresAt: number;
};

export interface CodeStore {
  /** 最後に送信した認証コード。なければ null */
  get(email: string): Promise<StoredCode | null>;
  /** 認証コードを保存する。既存のコードは置き換え、試行回数は 0 に戻す */
  save(email: string, code: StoredCode): Promise<void>;
  /**
   * 有効な認証コードの試行回数を 1 増やし、そのハッシュを返す。
   * 期限切れ・試行回数の上限・未送信なら null。
   * 比較の前に回数を消費することで、同時に大量の確認を送られても上限を超えない。
   */
  consumeAttempt(
    email: string,
    now: number,
    maxAttempts: number,
  ): Promise<string | null>;
  delete(email: string): Promise<void>;
}

export interface Mailer {
  sendVerificationCode(email: string, code: string): Promise<void>;
}

//メール送信の結果
export type SendResult =
  | { ok: true }
  | { ok: false; reason: "invalid-email" | "send-failed" }
  | { ok: false; reason: "cooldown"; retryAfterSeconds: number };

//認証の結果
export type VerifyResult =
  { ok: true } | { ok: false; reason: "wrong-code" | "expired" };

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

/** 画面側(org-web-ui)の形式チェックと同じ規則 */
export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value);
}

/** 全角数字や前後の空白を許し、6 桁の半角数字にそろえる。形式が違えば null */
export function normalizeCode(value: string) {
  const code = value.normalize("NFKC").trim();
  return new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code) ? code : null;
}

/** 偏りのない 6 桁の数字を生成 */
export function generateCode() {
  const range = 10 ** CODE_LENGTH;
  const limit = Math.floor(2 ** 32 / range) * range;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return String(buffer[0] % range).padStart(CODE_LENGTH, "0");
}

async function hashCode(email: string, code: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${email}:${code}`),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function sendVerificationCode(
  deps: { store: CodeStore; mailer: Mailer | undefined },
  rawEmail: string,
  now: number,
): Promise<SendResult> {
  const email = normalizeEmail(rawEmail);
  // メールアドレスが有効かチェック
  if (!isValidEmail(email)) return { ok: false, reason: "invalid-email" };

  const previous = await deps.store.get(email);
  // クールダウン内の時間に送られて来たら拒否
  if (previous && now < previous.sentAt + RESEND_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil(
      (previous.sentAt + RESEND_COOLDOWN_MS - now) / 1000,
    );
    return { ok: false, reason: "cooldown", retryAfterSeconds };
  }

  if (!deps.mailer) return { ok: false, reason: "send-failed" };
  const code = generateCode();
  // 送信に成功してから保存する。失敗したときは前の認証コードと再送までの待ち時間をそのまま残す
  try {
    await deps.mailer.sendVerificationCode(email, code);
  } catch (error) {
    console.error("Failed to send a verification code", error);
    return { ok: false, reason: "send-failed" };
  }
  await deps.store.save(email, {
    codeHash: await hashCode(email, code),
    sentAt: now,
    expiresAt: now + CODE_TTL_MS,
  });
  return { ok: true };
}

export async function verifyVerificationCode(
  deps: { store: CodeStore },
  rawEmail: string,
  rawCode: string,
  now: number,
): Promise<VerifyResult> {
  const email = normalizeEmail(rawEmail);
  const code = normalizeCode(rawCode);
  if (code === null) {
    // 形式が違う入力は試行回数に数えない。ただし有効なコードがなければ期限切れを優先して伝える
    const stored = await deps.store.get(email);
    return stored && now < stored.expiresAt
      ? { ok: false, reason: "wrong-code" }
      : { ok: false, reason: "expired" };
  }

  const expected = await deps.store.consumeAttempt(email, now, MAX_ATTEMPTS);
  if (expected === null) return { ok: false, reason: "expired" };
  if (expected !== (await hashCode(email, code)))
    return { ok: false, reason: "wrong-code" };

  await deps.store.delete(email);
  return { ok: true };
}
