// Wider than the input column, so that the headline stays on one line on a desktop.
export const hero = (
  <div className="text-center lg:-mx-28">
    <h1 className="enter-hero text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-semibold tracking-[-0.04em] text-balance">
      Резюме и задачи из текста встречи
    </h1>
    <p className="enter-item mt-3 text-lg leading-relaxed text-balance text-text-secondary [--enter-delay:0.15s]">
      Исполнитель и срок появятся, только если их назвали на встрече.
    </p>
  </div>
);

