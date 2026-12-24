import { AppHeader } from "@/components/app-header";
import { Summarizer } from "@/components/summarizer";

const hero = (
  <div className="stagger-entrance text-center">
    <h1 className="font-display text-[2.75rem] leading-[1.02] tracking-display text-balance sm:text-7xl">
      Всю встречу — <em className="block text-accent">в сухой остаток</em>
    </h1>
    <p className="mx-auto mt-5 max-w-[46ch] text-lg leading-relaxed text-balance text-text-secondary sm:text-xl">
      Вставьте текст разговора и получите краткое резюме и список задач: кто делает и к какому сроку.
    </p>
  </div>
);

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="px-4 pt-4 pb-16 sm:px-8 sm:pt-10">
        <Summarizer hero={hero} />
      </main>
      <footer className="type-label-s mt-auto px-4 pb-6 text-center leading-relaxed text-text-secondary">
        Текст уходит языковой модели DeepSeek и нигде не сохраняется. Не вставляйте конфиденциальные разговоры.
      </footer>
    </>
  );
}
