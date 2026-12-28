"use client";
export default function AppError({ reset }: { reset: () => void }) {
  return (
    <main>
      <article>
        <h1>Unable to display this activity</h1>
        <p>Return to the dashboard or try loading this activity again.</p>
        <button className="primary" onClick={reset}>
          Try again
        </button>{" "}
        <a href="./" className="soft">
          Dashboard
        </a>
      </article>
    </main>
  );
}
