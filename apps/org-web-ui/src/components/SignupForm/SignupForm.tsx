import styles from "./SignupForm.module.css";
import { useEffect, useReducer, useState } from "react";
import { ja } from "@/ja";
import {
  canSend,
  canVerify,
  cooldownSeconds,
  initialSignupState,
  isValidEmail,
  signupReducer,
} from "@/signup";
import { sendCode, verifyCode } from "@/signupApi";

const t = ja.signup;

/** アカウント登録画面の、メールアドレスの認証フォーム(認証コードの送信・再送・確認) */
export function SignupForm() {
  const [state, dispatch] = useReducer(signupReducer, initialSignupState);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [now, setNow] = useState(0);
  const remaining = cooldownSeconds(state, now);
  const coolingDown = remaining > 0;
  const sent = state.sentAt !== undefined;

  useEffect(() => {
    if (!coolingDown) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [coolingDown]);

  /** メールアドレスを確かめてから認証コードを送り、結果を状態に反映する */
  async function send() {
    if (!isValidEmail(email)) {
      dispatch({ type: "format-error" });
      return;
    }
    dispatch({ type: "send-start" });
    const result = await sendCode(email.trim());
    const at = Date.now();
    if (result.ok) {
      setNow(at);
      dispatch({ type: "send-success", at });
    } else if (result.reason === "cooldown") {
      setNow(at);
      dispatch({
        type: "send-cooldown",
        at,
        retryAfterSeconds: result.retryAfterSeconds,
      });
    } else {
      dispatch({ type: "send-failure", reason: result.reason });
    }
  }

  /** 入力された認証コードの確認を依頼し、結果を状態に反映する */
  async function verify() {
    dispatch({ type: "verify-start" });
    const result = await verifyCode(email.trim(), code.trim());
    // TODO: 確認に成功したら、ログイン方法選択画面へ遷移する(画面と、API が返す登録手続き用のトークンが未実装)
    dispatch(
      result.ok
        ? { type: "verify-success" }
        : { type: "verify-failure", reason: result.reason },
    );
  }

  return (
    <section className={styles.card} aria-labelledby="signup-title">
      <h1 id="signup-title" className={styles.title}>
        {t.title}
      </h1>
      <p className={styles.support}>{t.lead}</p>

      <form
        className={styles.group}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend(state, now)) void send();
        }}
      >
        <label className={styles.label} htmlFor="signup-email">
          {t.email}
        </label>
        <input
          id="signup-email"
          className={styles.input}
          type="email"
          autoComplete="email"
          placeholder={t.emailPlaceholder}
          value={email}
          aria-invalid={!!state.emailError}
          aria-describedby="signup-email-error"
          onChange={(e) => {
            setEmail(e.target.value);
            if (state.emailError && isValidEmail(e.target.value))
              dispatch({ type: "email-fixed" });
          }}
          onBlur={() => {
            if (email.trim() && !isValidEmail(email))
              dispatch({ type: "format-error" });
          }}
        />
        <p id="signup-email-error" className={styles.error} role="alert">
          {state.emailError && t.emailErrors[state.emailError]}
        </p>

        <button
          className={sent ? styles.secondary : styles.primary}
          type="submit"
          disabled={!canSend(state, now)}
          aria-describedby="signup-resend-error"
        >
          {state.pending === "send" ? t.sending : sent ? t.resend : t.send}
        </button>
        {coolingDown && (
          <p className={styles.support}>{t.resendIn(remaining)}</p>
        )}
        <p id="signup-resend-error" className={styles.error} role="alert">
          {state.resendError && t.resendErrors[state.resendError]}
        </p>
        <p className={styles.success} role="status">
          {sent && !state.resendError && !state.emailError && t.sent}
        </p>
      </form>

      <form
        className={styles.group}
        onSubmit={(e) => {
          e.preventDefault();
          if (canVerify(state, code)) void verify();
        }}
      >
        <label className={styles.label} htmlFor="signup-code">
          {t.code}
        </label>
        <input
          id="signup-code"
          className={styles.input}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          aria-invalid={!!state.verifyError}
          aria-describedby="signup-verify-error"
          onChange={(e) => setCode(e.target.value)}
        />
        <button
          className={styles.primary}
          type="submit"
          disabled={!canVerify(state, code)}
          aria-describedby="signup-verify-error"
        >
          {state.pending === "verify" ? t.verifying : t.verify}
        </button>
        <p id="signup-verify-error" className={styles.error} role="alert">
          {state.verifyError && t.verifyErrors[state.verifyError]}
        </p>
        <p className={styles.success} role="status">
          {state.verified && t.verified}
        </p>
      </form>
    </section>
  );
}
