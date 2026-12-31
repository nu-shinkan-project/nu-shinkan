// TODO: 実際のAPIができたら、このファイルの仮の関数を実際のAPI呼び出しに置き換える
// 実際のAPI呼び出しの代わりに使う仮の関数。返す結果は mockOutcomes で切り替える。
import type { SendError, VerifyError } from "@/signup";

export type Result<E> = { ok: true } | { ok: false; reason: E };

// TODO: 仮APIの結果の切り替え用。実際のAPIに置き換えたら削除する
export const mockOutcomes: {
  send: "ok" | SendError;
  verify: "ok" | VerifyError;
} = { send: "ok", verify: "ok" };

const delay = () => new Promise((resolve) => setTimeout(resolve, 400));

function toResult<E>(outcome: "ok" | E): Result<E> {
  return outcome === "ok" ? { ok: true } : { ok: false, reason: outcome };
}

// TODO: 仮の実装。実際の認証コード送信APIを呼ぶ
export const sendCode: (
  email: string,
) => Promise<Result<SendError>> = async () => {
  await delay();
  return toResult(mockOutcomes.send);
};

// TODO: 仮の実装。実際の認証コード確認APIを呼ぶ
export const verifyCode: (
  email: string,
  code: string,
) => Promise<Result<VerifyError>> = async () => {
  await delay();
  return toResult(mockOutcomes.verify);
};
