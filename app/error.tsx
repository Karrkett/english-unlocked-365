"use client";
import { useLanguage } from "./i18n";

export default function AppError({ reset }: { reset: () => void }) {
  const { t } = useLanguage();
  return (
    <main>
      <article>
        <h1>{t("Unable to display this activity")}</h1>
        <p>
          {t("Return to the dashboard or try loading this activity again.")}
        </p>
        <button className="primary" onClick={reset}>
          {t("Try again")}
        </button>{" "}
        <a href="./" className="soft">
          {t("Dashboard")}
        </a>
      </article>
    </main>
  );
}
