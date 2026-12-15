import "@pyahu/css/styles.css";
import "@pyahu/css/integrations.css";
import { createTheme } from "@pyahu/tokens/theme";

export default function Layout({ children }) {
  return (
    <html
      lang="en"
      data-py-theme="dark"
      style={createTheme("#ee1c27", "neutral")}
    >
      <body className="py-canvas">{children}</body>
    </html>
  );
}
