export const THEME_STORAGE_KEY = "summatim:theme";

export type ThemeScriptProps = {
  storageKey?: string;
  nonce?: string;
};

/**
 * Sets data-theme on <html> before first paint. The host <html> needs
 * suppressHydrationWarning because the attribute differs from the server markup.
 */
export function ThemeScript({ storageKey = THEME_STORAGE_KEY, nonce }: ThemeScriptProps) {
  // "<" is escaped so a key can never close the script element.
  const key = JSON.stringify(storageKey).replace(/</g, "\\x3c");
  const code = `(function(){try{var t=localStorage.getItem(${key});if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}
