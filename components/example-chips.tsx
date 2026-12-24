import { Button } from "@summatim/ui";

import { EXAMPLES } from "@/lib/meeting/example";

type Props = { disabled: boolean; onPick: (text: string) => void };

export function ExampleChips({ disabled, onPick }: Props) {
  return (
    <div role="group" aria-label="Примеры встреч" className="flex flex-wrap items-center justify-center gap-2">
      <span className="type-label-m mr-1 text-text-secondary">Попробуйте:</span>
      {EXAMPLES.map((example) => (
        <Button
          key={example.label}
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => onPick(example.text)}
          className="border border-border-tertiary bg-background-primary"
        >
          {example.label}
        </Button>
      ))}
    </div>
  );
}
