import { ThemeSwitch } from "@summatim/ui";

import { Brand } from "./brand";
import { SettingsDialog } from "./settings/settings-dialog";

const themeLabels = {
  group: "Тема оформления",
  system: "Как в системе",
  light: "Светлая тема",
  dark: "Тёмная тема",
};

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 py-3 sm:px-8 sm:py-5">
      <Brand />
      <div className="flex items-center gap-1 sm:gap-3">
        <ThemeSwitch labels={themeLabels} size="responsive" />
        <SettingsDialog />
      </div>
    </header>
  );
}
