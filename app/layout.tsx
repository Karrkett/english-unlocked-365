import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = { title: "English Unlocked 365" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
