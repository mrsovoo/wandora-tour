import { Search, SlidersHorizontal } from "lucide-react";

export default function MobileSearchBar({
  value,
  onChange,
  onSubmit,
  onFilter,
  placeholder = "Qidirish",
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      className="ring-line flex h-[54px] items-center gap-2 rounded-full bg-white pl-4 pr-1.5 shadow-[0_16px_36px_-28px_rgba(16,17,19,0.55)]"
    >
      <Search size={19} className="shrink-0 text-ink-mute" strokeWidth={2} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Yo‘nalishlarni qidirish"
        className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-mute"
      />
      {onFilter && (
        <button
          type="button"
          onClick={onFilter}
          aria-label="Filtrlarni ochish"
          className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-ink text-white transition active:scale-95"
        >
          <SlidersHorizontal size={17} />
        </button>
      )}
    </form>
  );
}
