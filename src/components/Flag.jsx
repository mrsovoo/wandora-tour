export default function Flag({ code, className = "h-[14px] w-[20px]" }) {
  if (!code) return null;
  return (
    <img
      src={`/flags/${code}.svg`}
      alt=""
      aria-hidden="true"
      className={`shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(16,17,19,0.08)] ${className}`}
    />
  );
}
