type Option<T extends string> = { value: T; label: string; hint?: string };

type Props<T extends string> = {
  legend: string;
  name: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Native radios drawn as tiles, so arrows and screen readers work without extra code. */
export function OptionGroup<T extends string>({ legend, name, options, value, onChange }: Props<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="type-body-m-emphasis mb-2">{legend}</legend>
      <div className="flex flex-col gap-2 sm:flex-row">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-11 flex-1 cursor-pointer flex-col justify-center rounded-16 border border-border-tertiary px-4 py-2.5 transition-colors hover:bg-background-tertiary has-checked:border-accent has-checked:bg-notice-info-surface has-focus-visible:shadow-focus-ring"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className="type-label-m font-medium">{option.label}</span>
            {option.hint ? (
              <span className="type-label-s mt-1 text-text-secondary">{option.hint}</span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
