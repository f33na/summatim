import { AppHeader } from "@/components/app-header";
import { Summarizer } from "@/components/summarizer";

// Wider than the input column, so that the headline stays on one line on a desktop.
const hero = (
    <div className="text-center lg:-mx-28">
    <h1 className="enter-hero text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-semibold tracking-[-0.04em] text-balance">
      Резюме и задачи из текста встречи
    </h1>
    <p className="enter-item mt-3 text-lg leading-relaxed text-balance text-text-secondary [--enter-delay:0.15s]">
      Исполнитель и срок появятся, только если их назвали на встрече.
    </p>
  </div>
);

export default function Home() {
  return (
    <>
      <div className="sky m-2 flex flex-1 flex-col rounded-surface sm:m-3 sm:rounded-40">
        <AppHeader />
        <main className="flex-1 px-2 pt-6 pb-10 sm:px-8 sm:pt-14 sm:pb-16">
          <Summarizer hero={hero} />
        </main>
      </div>
      <footer className="type-label-s px-4 pt-1 pb-4 text-center leading-relaxed text-text-secondary">
        Текст уходит языковой модели DeepSeek и нигде не сохраняется. Не вставляйте конфиденциальные разговоры.
      </footer>
    </>
  );
}
