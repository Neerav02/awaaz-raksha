import { LANGUAGES, type LangCode } from '../engine/i18n';

interface LanguagePickerProps {
  selected: LangCode;
  onSelect: (lang: LangCode) => void;
  heading: string;
}

export function LanguagePicker({ selected, onSelect, heading }: LanguagePickerProps) {
  return (
    <section aria-label={heading}>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
        {heading}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {LANGUAGES.map((item) => {
          const isActive = selected === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onSelect(item.code)}
              aria-pressed={isActive}
              className={`min-h-[56px] px-4 py-2.5 border rounded-btn font-semibold text-left text-base transition-colors ${
                isActive
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-surface text-ink border-border hover:bg-cream-dark'
              }`}
            >
              {item.nativeName}
            </button>
          );
        })}
      </div>
    </section>
  );
}
