import { createFileRoute } from "@tanstack/react-router";
import { SignupForm } from "@/components/SignupForm/SignupForm";
import styles from "@/SignupPage.module.css";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

/** アカウント登録画面 */
function SignupPage() {
  return (
    <main className={styles.page}>
      <SignupForm />
    </main>
  );
}
