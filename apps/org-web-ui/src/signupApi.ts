// 組織ユーザ認証サービス(org-auth)の、アカウント登録用の認証コードAPIを呼ぶ。
// HTTP の応答を、画面で扱う結果(SendResult / VerifyResult)に変換する。
import type { SendError, VerifyError } from "@/signup";

export type Result<E> = { ok: true } | { ok: false; reason: E };

export type SendResult =
  | Result<Exclude<SendError, "cooldown">>
  | { ok: false; reason: "cooldown"; retryAfterSeconds: number };

/** org-auth のベースURL。末尾は "/" で終わる(例: http://localhost:6173/) */
const baseUrl: string = import.meta.env.VITE_ORG_AUTH;

/** JSON を POST する。通信自体に失敗したときは undefined を返す */
async function postJson(path: string, body: unknown) {
  try {
    return await fetch(new URL(path, baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error(`Failed to call ${path}`, error);
    return undefined;
  }
}

/** 再送までの待ち時間(秒)を、応答本文の retryAfterSeconds か Retry-After ヘッダから読む */
async function readRetryAfterSeconds(response: Response) {
  const body: unknown = await response.json().catch(() => undefined);
  const fromBody =
    typeof body === "object" && body !== null && "retryAfterSeconds" in body
      ? Number(body.retryAfterSeconds)
      : Number.NaN;
  const seconds = Number.isFinite(fromBody)
    ? fromBody
    : Number(response.headers.get("Retry-After"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : 1;
}

/** 送信APIの応答を結果に変換する。想定外の応答はすべて送信失敗として扱う */
export async function toSendResult(
  response: Response | undefined,
): Promise<SendResult> {
  if (!response) return { ok: false, reason: "send-failed" };
  switch (response.status) {
    case 204:
      return { ok: true };
    case 400:
      return { ok: false, reason: "invalid-email" };
    case 429:
      return {
        ok: false,
        reason: "cooldown",
        retryAfterSeconds: await readRetryAfterSeconds(response),
      };
    default:
      return { ok: false, reason: "send-failed" };
  }
}

/** 確認APIの応答を結果に変換する。想定外の応答はすべて確認失敗として扱う */
export function toVerifyResult(
  response: Response | undefined,
): Result<VerifyError> {
  if (!response) return { ok: false, reason: "verify-failed" };
  switch (response.status) {
    case 204:
      return { ok: true };
    case 400:
      return { ok: false, reason: "wrong-code" };
    case 410:
      return { ok: false, reason: "expired" };
    default:
      return { ok: false, reason: "verify-failed" };
  }
}

/** 連絡用メールアドレスに認証コードを送る(再送も同じ) */
export async function sendCode(email: string): Promise<SendResult> {
  return toSendResult(await postJson("signup/verification-code", { email }));
}

/** 入力された認証コードを確認する */
export async function verifyCode(
  email: string,
  code: string,
): Promise<Result<VerifyError>> {
  return toVerifyResult(
    await postJson("signup/verification-code/verify", { email, code }),
  );
}
