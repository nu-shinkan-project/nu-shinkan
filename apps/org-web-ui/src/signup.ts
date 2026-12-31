export const COOLDOWN_MS = 60_000;

export type SendError = "invalid-email" | "send-failed";
export type VerifyError = "wrong-code" | "expired";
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
  | { type: "send-failure"; reason: SendError }
  | { type: "verify-start" }
  | { type: "verify-success" }
  | { type: "verify-failure"; reason: VerifyError };

export const initialSignupState: SignupState = { verified: false };

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim());
}

/** 送信ボタンが再び有効になるまでの残り秒数。無効化していなければ 0 */
export function cooldownSeconds(state: SignupState, now: number) {
  if (state.sentAt === undefined) return 0;
  return Math.max(0, Math.ceil((state.sentAt + COOLDOWN_MS - now) / 1000));
}

//メールを送信できる
export function canSend(state: SignupState, now: number) {
  return !state.pending && cooldownSeconds(state, now) === 0;
}

//認証コードを認証できる
export function canVerify(state: SignupState, code: string) {
  return !state.pending && state.sentAt !== undefined && !!code.trim();
}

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
    case "verify-start":
      return { ...state, pending: "verify", verifyError: undefined };
    case "verify-success":
      return { ...state, pending: undefined, verified: true };
    case "verify-failure":
      return { ...state, pending: undefined, verifyError: action.reason };
  }
}
