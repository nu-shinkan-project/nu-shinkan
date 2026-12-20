import reactImg from "@/assets/react.svg";
import styles from "./HeroBanner.module.css";
import { ja } from "@/ja";
export function HeroBanner() {
  return (
    <header className={styles.hero}>
      <div>
        <h1>
          {ja.title[0]}
          <br />
          {ja.title[1]}
        </h1>
        <p>{ja.subtitle}</p>
      </div>
      <img src={reactImg} alt="" />
    </header>
  );
}
