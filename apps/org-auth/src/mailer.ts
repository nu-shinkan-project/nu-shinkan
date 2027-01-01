import type { Mailer } from "./verification";

/**
 * 環境変数 VERIFICATION_MAILER に応じてメールの送信方法を選ぶ。
 * 送信方法がない環境では undefined を返し、送信は失敗として扱う。
 */
export function createMailer(kind: string): Mailer | undefined {
  switch (kind) {
    case "console":
      return consoleMailer;
    // TODO: 実際のメール送信サービスが決まったら、ここに追加する
    default:
      return undefined;
  }
}

/** 開発用。メールを送らず、認証コードをログに出す。ローカル環境以外では使わない */
const consoleMailer: Mailer = {
  sendVerificationCode(email, code) {
    console.log(`[verification code] ${email}: ${code}`);
    return Promise.resolve();
  },
};
