export const COOLDOWN_MS = 60_000;

/** cooldown: 直前に送信済みのため、サーバが再送を受け付けなかった */
export type SendError = "invalid-email" | "send-failed" | "cooldown";
/** verify-failed: 通信の失敗など、コードの正誤を確かめられなかった */
export type VerifyError = "wrong-code" | "expired" | "verify-failed";
export type EmailError = "format" | SendError;

export type SignupState = {
  /** 最後に認証コードの送信に成功した時刻。未送信なら undefined */
  sentAt?: number;
  pending?: "send" | "verify";
  /** 連絡用メールアドレス欄の直下に表示する */
  emailError?: EmailError;
  /** “認証コードを再送する” ボタンの直下に表示する */
  resendError?: SendError;
  /** “認証コードを確認する” ボタンの直下に表示する */
  verifyError?: VerifyError;
  verified: boolean;
};

export type SignupAction =
  | { type: "format-error" }
  | { type: "email-fixed" }
  | { type: "send-start" }
  | { type: "send-success"; at: number }
  | { type: "send-failure"; reason: Exclude<SendError, "cooldown"> }
  /** サーバから、あと retryAfterSeconds 秒は再送できないと返された */
  | { type: "send-cooldown"; at: number; retryAfterSeconds: number }
  | { type: "verify-start" }
  | { type: "verify-success" }
  | { type: "verify-failure"; reason: VerifyError };

export const initialSignupState: SignupState = { verified: false };

/** メールアドレスの形式が正しいか(前後の空白は無視する) */
export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim());
}

/** 送信ボタンが再び有効になるまでの残り秒数。無効化していなければ 0 */
export function cooldownSeconds(state: SignupState, now: number) {
  if (state.sentAt === undefined) return 0;
  return Math.max(0, Math.ceil((state.sentAt + COOLDOWN_MS - now) / 1000));
}

/** 認証コードを送信(再送)できるか */
export function canSend(state: SignupState, now: number) {
  return !state.pending && cooldownSeconds(state, now) === 0;
}

/** 認証コードの確認を依頼できるか。確認に成功した後は、もう確認しない */
export function canVerify(state: SignupState, code: string) {
  return (
    !state.pending &&
    !state.verified &&
    state.sentAt !== undefined &&
    !!code.trim()
  );
}

/** 登録手続きの状態を、操作や API の結果に応じて更新する */
export function signupReducer(
  state: SignupState,
  action: SignupAction,
): SignupState {
  switch (action.type) {
    case "format-error":
      return { ...state, emailError: "format", resendError: undefined };
    case "email-fixed":
      return { ...state, emailError: undefined };
    case "send-start":
      return {
        ...state,
        pending: "send",
        emailError: undefined,
        resendError: undefined,
      };
    case "send-success":
      return { ...state, pending: undefined, sentAt: action.at };
    case "send-failure":
      // 初回送信の失敗はメールアドレス欄の直下、再送の失敗は再送ボタンの直下に出す
      return state.sentAt === undefined
        ? { ...state, pending: undefined, emailError: action.reason }
        : { ...state, pending: undefined, resendError: action.reason };
    case "send-cooldown": {
      // サーバ側では認証コードが送信済みなので、送信済みとして扱い、残り時間の再送を止める。
      // エラーの表示場所は send-failure と同じく、それまでに送信済みだったかで分ける
      const error = state.sentAt === undefined ? "emailError" : "resendError";
      return {
        ...state,
        pending: undefined,
        sentAt: action.at + action.retryAfterSeconds * 1000 - COOLDOWN_MS,
        [error]: "cooldown",
      };
    }
    case "verify-start":
      return { ...state, pending: "verify", verifyError: undefined };
    case "verify-success":
      return { ...state, pending: undefined, verified: true };
    case "verify-failure":
      // 成功の表示と失敗の表示が同時に出ないよう、成功の状態を取り消す
      return {
        ...state,
        pending: undefined,
        verifyError: action.reason,
        verified: false,
      };
  }
}
