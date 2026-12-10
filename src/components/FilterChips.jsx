export default function FilterChips({
  items,
  value,
  onChange,
  className = "",
  size = "md",
}) {
  const sizing =
    size === "sm"
      ? "h-9 px-4 text-[12px]"
      : "h-10 px-5 text-[12.5px]";

  return (
    <div className={`no-scrollbar flex gap-2 overflow-x-auto ${className}`}>
      {items.map((item) => {
        const active = item === value;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`${sizing} shrink-0 whitespace-nowrap rounded-full font-semibold transition duration-300 ${
              active
                ? "bg-brand text-white shadow-[0_10px_24px_-14px_rgba(10,127,224,0.9)]"
                : "border border-black/[0.06] bg-white text-ink-soft hover:border-black/15 hover:text-ink"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
