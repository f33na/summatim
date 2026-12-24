"use client";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  IconButton,
} from "@summatim/ui";

import { DEFAULT_SETTINGS } from "@/lib/meeting/settings";

import { SettingsIcon } from "./settings-icon";
import { SettingsForm } from "./settings-form";
import { useSettings } from "./use-settings";

export function SettingsDialog() {
  const { settings, update, reset } = useSettings();
  const changed = JSON.stringify(settings) !== JSON.stringify(DEFAULT_SETTINGS);

  return (
    <Dialog>
      <DialogTrigger render={<IconButton aria-label="Настройки" size="lg" className="relative" />}>
        <SettingsIcon />
        {changed ? <span aria-hidden="true" className="absolute top-2 right-2 size-2 rounded-full bg-accent" /> : null}
      </DialogTrigger>
      <DialogContent closeLabel="Закрыть">
        <DialogTitle>Настройки</DialogTitle>
        <DialogDescription>Хранятся только в этом браузере и применяются к следующему запросу.</DialogDescription>
        <div className="mt-6">
          <SettingsForm settings={settings} onChange={update} />
        </div>
        <div className="mt-6 flex flex-wrap-reverse justify-between gap-2">
          <Button variant="ghost" onClick={reset}>
            Сбросить настройки
          </Button>
          <DialogClose render={<Button />}>Готово</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
