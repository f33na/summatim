import { AppHeader } from "@/widgets/app-header";
import { MeetingWorkspace } from "@/widgets/meeting-workspace";

import { hero } from "./hero";

export function HomePage() {
  return (
    <>
      <div className="sky m-2 flex flex-1 flex-col rounded-surface sm:m-3 sm:rounded-40">
        <AppHeader />
        <main className="flex-1 px-2 pt-6 pb-10 sm:px-8 sm:pt-14 sm:pb-16">
          <MeetingWorkspace hero={hero} />
        </main>
      </div>
      <footer className="type-label-s px-4 pt-1 pb-4 text-center leading-relaxed text-text-secondary">
        Текст уходит языковой модели DeepSeek и нигде не сохраняется. Не вставляйте конфиденциальные разговоры.
      </footer>
    </>
  );
}
