import { Button, Callout } from "@/shared/ui";

import { ERROR_MESSAGES, type ErrorCode } from "../model/errors";

export function RequestError({ code, onRetry }: { code: ErrorCode; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-5 p-6 sm:p-10">
      <h2 className="enter-rich text-[1.75rem] font-semibold tracking-tight">Не получилось</h2>
      <Callout variant="error" className="enter-rich w-full items-start rounded-16 [--enter-delay:0.09s]">
        {ERROR_MESSAGES[code]}
      </Callout>
      <p className="enter-rich type-body-m text-text-secondary [--enter-delay:0.18s]">Текст встречи на месте, вводить его заново не нужно.</p>
      <Button onClick={onRetry} className="enter-rich [--enter-delay:0.27s]">
        Повторить
      </Button>
    </div>
  );
}
