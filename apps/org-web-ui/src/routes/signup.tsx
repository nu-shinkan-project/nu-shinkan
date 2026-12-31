import { createFileRoute } from "@tanstack/react-router";
import { SignupForm } from "@/components/SignupForm/SignupForm";
// TODO: 仮APIの開発用パネル。実際のAPIに置き換えたら削除する
import { MockApiPanel } from "@/components/MockApiPanel/MockApiPanel";
import styles from "@/SignupPage.module.css";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  return (
    <main className={styles.page}>
      <SignupForm />
      {/* TODO: 仮APIの開発用パネル。実際のAPIに置き換えたら削除する */}
      {import.meta.env.DEV && <MockApiPanel />}
    </main>
  );
}
