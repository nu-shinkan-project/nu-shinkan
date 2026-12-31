import styles from "./MockApiPanel.module.css";
import { useState } from "react";
import { ja } from "@/ja";
import { mockOutcomes } from "@/signupApi";

const t = ja.mock;

// TODO: 仮APIの結果を切り替える開発用パネル。実際のAPIに置き換えたら削除する
/** 開発時だけ表示し、仮APIが返す結果を切り替える */
export function MockApiPanel() {
  const [outcomes, setOutcomes] = useState({ ...mockOutcomes });
  function update(next: typeof outcomes) {
    Object.assign(mockOutcomes, next);
    setOutcomes(next);
  }
  return (
    <aside className={styles.panel} aria-label={t.title}>
      <strong>{t.title}</strong>
      <label>
        {t.send}
        <select
          value={outcomes.send}
          onChange={(e) =>
            update({
              ...outcomes,
              send: e.target.value as typeof outcomes.send,
            })
          }
        >
          <option value="ok">{t.ok}</option>
          {Object.entries(ja.signup.resendErrors).map(([value, label]) => (
            <option key={value} value={value}>
              {value}: {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.verify}
        <select
          value={outcomes.verify}
          onChange={(e) =>
            update({
              ...outcomes,
              verify: e.target.value as typeof outcomes.verify,
            })
          }
        >
          <option value="ok">{t.ok}</option>
          {Object.entries(ja.signup.verifyErrors).map(([value, label]) => (
            <option key={value} value={value}>
              {value}: {label}
            </option>
          ))}
        </select>
      </label>
    </aside>
  );
}
