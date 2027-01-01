import type { EmailError, SendError, VerifyError } from "@/signup";

const sendErrors: Record<SendError, string> = {
  "invalid-email":
    "このメールアドレスには送信できません。入力内容を確認してください。",
  "send-failed":
    "認証コードを送信できませんでした。時間をおいてもう一度お試しください。",
};

export const ja = {
  siteName: "名大新歓まとめ 管理",
  signup: {
    title: "アカウント登録",
    lead: "連絡用メールアドレスに認証コードを送ります。届いたコードを入力して登録を進めてください。",
    email: "連絡用メールアドレス",
    emailPlaceholder: "example@example.com",
    send: "認証コードを送信する",
    resend: "認証コードを再送する",
    sending: "送信中…",
    resendIn: (seconds: number) => `あと${seconds}秒で再送できます`,
    sent: "認証コードを送信しました。メールを確認してください。",
    code: "認証コード",
    verify: "認証コードを確認する",
    verifying: "確認中…",
    verified: "認証が完了しました。",
    emailErrors: {
      format: "メールアドレスの形式が正しくありません。",
      ...sendErrors,
    } satisfies Record<EmailError, string>,
    resendErrors: sendErrors,
    verifyErrors: {
      "wrong-code": "認証コードが正しくありません。",
      expired:
        "認証コードの有効期限が切れています。認証コードを再送してください。",
    } satisfies Record<VerifyError, string>,
  },
  // TODO: 仮APIの開発用パネルの文言。パネルを削除するときに一緒に削除する
  mock: {
    title: "仮APIの結果（開発用）",
    send: "送信・再送",
    verify: "確認",
    ok: "成功",
  },
};
