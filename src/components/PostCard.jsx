import { Link } from "react-router-dom";
import { ArrowUpRight, Send } from "lucide-react";
import SmartImage from "./SmartImage";
import { formatDate } from "../data/news";
import { getDestination } from "../data/travel";

export default function PostCard({ post, variant = "grid", className = "" }) {
  const destination = post.destination ? getDestination(post.destination) : null;
  const to = destination ? `/destinations/${destination.slug}` : "/news";

  if (variant === "row") {
    return (
      <Link
        to={to}
        className={`group flex items-center gap-3 rounded-[22px] bg-white p-2.5 ring-line ${className}`}
      >
        <SmartImage
          src={post.image}
          alt={post.title}
          className="h-[76px] w-[76px] shrink-0 rounded-[16px]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-brand-700">
              {post.tag}
            </span>
            {post.status === "channel" && (
              <Send size={10} className="text-brand" aria-label="Kanalga yuborilgan" />
            )}
          </div>
          <h3 className="mt-1 clamp-2 text-[13px] font-bold leading-snug tracking-[-0.02em]">
            {post.title}
          </h3>
          <p className="mt-1 text-[10.5px] text-ink-mute">{formatDate(post.createdAt)}</p>
        </div>
        <ArrowUpRight size={15} className="mr-1 shrink-0 text-ink-mute" />
      </Link>
    );
  }

  if (variant === "rail") {
    return (
      <Link to={to} className={`group block w-[246px] shrink-0 snap-start ${className}`}>
        <div className="relative aspect-[1.35] overflow-hidden rounded-[22px] bg-ink">
          <SmartImage src={post.image} alt={post.title} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent opacity-70" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur">
            {post.tag}
          </span>
        </div>
        <h3 className="mt-2.5 clamp-2 text-[14px] font-bold leading-snug tracking-[-0.02em]">
          {post.title}
        </h3>
        <p className="mt-1 text-[10.5px] text-ink-mute">{formatDate(post.createdAt)}</p>
      </Link>
    );
  }

  return (
    <Link
      to={to}
      className={`group flex h-full flex-col rounded-[26px] border border-black/[0.05] bg-white p-3 transition duration-500 hover:-translate-y-1 hover:shadow-card ${className}`}
    >
      <div className="relative aspect-[1.5] overflow-hidden rounded-[19px] bg-ink">
        <SmartImage
          src={post.image}
          alt={post.title}
          className="absolute inset-0"
          imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.06]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink backdrop-blur">
          {post.tag}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <h3 className="clamp-2 text-[16px] font-bold leading-snug tracking-[-0.025em]">
          {post.title}
        </h3>
        <p className="mt-2 clamp-2 text-[11.5px] leading-relaxed text-ink-mute">{post.body}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-[10.5px] text-ink-mute">
          <span>{formatDate(post.createdAt)}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
            O‘qish <ArrowUpRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}
