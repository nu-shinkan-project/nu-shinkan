import type { EmailError, SendError, VerifyError } from "@/signup";

const sendErrors: Record<SendError, string> = {
  "invalid-email":
    "このメールアドレスには送信できません。入力内容を確認してください。",
  "send-failed":
    "認証コードを送信できませんでした。時間をおいてもう一度お試しください。",
  cooldown:
    "認証コードは送信済みです。届いたコードを入力するか、しばらく待ってから再送してください。",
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
      "verify-failed":
        "認証コードを確認できませんでした。時間をおいてもう一度お試しください。",
    } satisfies Record<VerifyError, string>,
  },
};
