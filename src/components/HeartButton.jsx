import { Heart } from "lucide-react";
import { useApp } from "../store/AppContext";

const tones = {
  glass:
    "border border-white/40 bg-white/20 text-white backdrop-blur-md hover:bg-white/30",
  light: "border border-black/[0.06] bg-white text-ink shadow-sm hover:bg-white",
  ghost: "bg-ink/[0.04] text-ink hover:bg-ink/[0.08]",
};

export default function HeartButton({
  id,
  tone = "glass",
  className = "",
  size = 18,
  label,
}) {
  const { isSaved, toggleSaved } = useApp();
  const active = isSaved(id);

  return (
    <button
      type="button"
      aria-label={label || (active ? "Saqlanganlardan olib tashlash" : "Saqlanganlarga qo‘shish")}
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSaved(id);
      }}
      className={`grid h-10 w-10 place-items-center rounded-full transition duration-300 active:scale-90 ${
        active ? "border-white/60 bg-white text-ink" : tones[tone]
      } ${className}`}
    >
      <Heart
        size={size}
        strokeWidth={active ? 0 : 1.9}
        className={active ? "fill-ink text-ink" : "fill-transparent"}
      />
    </button>
  );
}
