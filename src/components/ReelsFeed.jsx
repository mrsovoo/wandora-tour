import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Heart,
  MapPin,
  MessageCircle,
  Music2,
  Play,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { reelComments } from "../data/reelComments";

function initials(name) {
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

function formatCount(value) {
  if (value >= 10000) return `${Math.round(value / 1000)}k`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return `${value}`;
}

function RailButton({ label, count, active, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group flex flex-col items-center gap-1 text-white transition"
    >
      <span
        className={`grid h-11 w-11 place-items-center rounded-full bg-black/30 backdrop-blur-md transition group-hover:bg-black/50 ${
          active ? "text-brand-300" : "text-white"
        }`}
      >
        {children}
      </span>
      {count !== undefined && (
        <span className="text-[10px] font-semibold text-white/85 drop-shadow">
          {formatCount(count)}
        </span>
      )}
    </button>
  );
}

export default function ReelsFeed({ items, startId }) {
  const startIndex = useMemo(() => {
    const found = items.findIndex((item) => item.id === startId);
    return found < 0 ? 0 : found;
  }, [items, startId]);

  const scrollerRef = useRef(null);
  const slideRefs = useRef([]);
  const videoRefs = useRef([]);

  const [active, setActive] = useState(startIndex);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(() => new Set());
  const [saved, setSaved] = useState(() => new Set());
  const [following, setFollowing] = useState(() => new Set());
  const [expanded, setExpanded] = useState(() => new Set());
  const [commentMap, setCommentMap] = useState({});
  const [commentsFor, setCommentsFor] = useState(null);
  const [commentName, setCommentName] = useState("Siz");
  const [commentText, setCommentText] = useState("");
  const [toast, setToast] = useState("");
  const [burst, setBurst] = useState(null);
  const lastTapRef = useRef(0);
  const burstTimerRef = useRef(null);

  const reel = items[active];

  // Start on the reel requested in ?start=... (after layout is measured).
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const jump = () => {
      scroller.scrollTop = startIndex * scroller.clientHeight;
    };
    jump();
    const frame = requestAnimationFrame(jump);
    return () => cancelAnimationFrame(frame);
  }, [startIndex]);

  // Which slide is on screen?
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActive(Number(entry.target.dataset.index));
          }
        });
      },
      { root: scroller, threshold: [0.6] }
    );
    slideRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [items.length]);

  // Only the reel in view plays; the rest stay paused and rewind.
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      video.muted = muted;
      if (index === active) {
        const played = video.play();
        if (played?.catch) played.catch(() => setPaused(true));
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          /* metadata not ready yet */
        }
      }
    });
    setProgress(0);
    setPaused(false);
    if (reel && window.history?.replaceState) {
      window.history.replaceState(null, "", `/reels?start=${reel.id}`);
    }
  }, [active, muted, reel]);

  // Keyboard support on desktop.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setCommentsFor(null);
        event.target?.blur?.();
        return;
      }
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") go(1);
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") go(-1);
      if (event.key === " " && videoRefs.current[active]) {
        event.preventDefault();
        togglePlay();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => () => clearTimeout(burstTimerRef.current), []);

  useEffect(() => {
    if (!commentsFor) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [commentsFor]);

  const go = (step) => {
    const next = Math.min(items.length - 1, Math.max(0, active + step));
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ top: next * scroller.clientHeight, behavior: "smooth" });
    }
    setActive(next);
  };

  const togglePlay = () => {
    const video = videoRefs.current[active];
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const likeItem = (id) => {
    setLiked((current) => new Set(current).add(id));
    setBurst(id);
    clearTimeout(burstTimerRef.current);
    burstTimerRef.current = setTimeout(() => setBurst(null), 820);
    const video = videoRefs.current[active];
    if (video?.paused) {
      video.play().catch(() => {});
      setPaused(false);
    }
  };

  // Instagram gesture: one tap pauses, a quick double tap likes.
  const tapVideo = (item) => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      likeItem(item.id);
      return;
    }
    lastTapRef.current = now;
    togglePlay();
  };

  const toggleSet = (setter, id) =>
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const share = async (item) => {
    const url = `${window.location.origin}/reels?start=${item.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.caption, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Havola nusxalandi");
    } catch {
      setToast("Havolani nusxalab bo‘lmadi");
    }
  };

  const listFor = (item) => [
    ...(reelComments[item.id] || []),
    ...(commentMap[item.id] || []),
  ];
  const countFor = (item) =>
    (item.commentCount || 0) + (commentMap[item.id]?.length || 0);

  const sheetReel = items.find((item) => item.id === commentsFor);

  const submitComment = (event) => {
    event.preventDefault();
    if (!commentText.trim() || !sheetReel) return;
    const entry = {
      id: `local-${Date.now()}`,
      name: commentName.trim() || "Siz",
      text: commentText.trim(),
      time: "hozir",
    };
    setCommentMap((current) => ({
      ...current,
      [sheetReel.id]: [...(current[sheetReel.id] || []), entry],
    }));
    setCommentText("");
  };

  return (
    <div className="relative bg-black text-white">
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
        <img
          key={reel?.id}
          src={reel?.image}
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-125 object-cover opacity-25 blur-3xl transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
      </div>
      <div
        ref={scrollerRef}
        className="no-scrollbar relative z-10 h-[100dvh] snap-y snap-mandatory overflow-y-scroll overscroll-contain lg:h-[calc(100dvh-78px)]"
      >
        {items.map((item, index) => {
          const isActive = index === active;
          const isLiked = liked.has(item.id);
          const isSaved = saved.has(item.id);
          const isFollowing = following.has(item.id);

          return (
            <section
              key={item.id}
              data-index={index}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              className="relative flex h-full w-full snap-start snap-always items-center justify-center"
            >
              <div className="relative h-full w-full overflow-hidden bg-black lg:h-[calc(100%-16px)] lg:w-auto lg:aspect-[9/16] lg:rounded-[26px]">
                {item.video ? (
                  <video
                    ref={(node) => {
                      videoRefs.current[index] = node;
                    }}
                    src={item.video}
                    poster={item.image}
                    muted={muted}
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={item.title}
                    onClick={() => tapVideo(item)}
                    onDoubleClick={() => likeItem(item.id)}
                    onTimeUpdate={(event) => {
                      if (!isActive) return;
                      const video = event.currentTarget;
                      if (video.duration) setProgress(video.currentTime / video.duration);
                    }}
                    onPlay={() => isActive && setPaused(false)}
                    onPause={() => isActive && setPaused(true)}
                    className="h-full w-full cursor-pointer object-cover"
                  />
                ) : (
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`h-full w-full object-cover ${isActive ? "reel-drift" : ""}`}
                  />
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/15" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-black/35">
                  <div
                    className="h-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] transition-[width] duration-200"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>

                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 pt-[max(14px,env(safe-area-inset-top))]">
                  <div className="pointer-events-auto flex items-center gap-2">
                    <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[11px] font-bold backdrop-blur-md">
                      Reels
                    </span>
                    <span className="text-[10px] font-semibold text-white/60">
                      {index + 1}/{items.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMuted((value) => !value)}
                    aria-label={muted ? "Ovozni yoqish" : "Ovozni o‘chirish"}
                    className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55"
                  >
                    {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                </div>

                {burst === item.id && (
                  <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
                    <Heart
                      size={112}
                      className="reel-burst fill-white text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                )}

                {paused && isActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-10 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md"
                  >
                    <Play size={26} className="ml-1 fill-white" />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 pb-[max(96px,calc(env(safe-area-inset-bottom)+88px))] pt-16 lg:px-5 lg:pb-6">
                  <div className="pointer-events-auto flex items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-800 text-[11px] font-bold">
                      {initials(item.author)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-bold">{item.author}</p>
                      <p className="text-[9.5px] text-white/55">{item.place}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSet(setFollowing, item.id)}
                      className={`ml-1 h-7 rounded-full border px-2.5 text-[9.5px] font-bold transition ${
                        isFollowing
                          ? "border-white/30 bg-white/15 text-white"
                          : "border-white bg-white text-ink hover:bg-brand-50"
                      }`}
                    >
                      {isFollowing ? "Kuzatilmoqda" : "Kuzatish"}
                    </button>
                  </div>

                  <p
                    onClick={() => toggleSet(setExpanded, item.id)}
                    className={`mt-2.5 max-w-[86%] cursor-pointer text-[12px] leading-relaxed text-white/90 ${
                      expanded.has(item.id) ? "" : "line-clamp-2"
                    }`}
                  >
                    {item.caption}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {item.caption.length > 72 && (
                      <button
                        type="button"
                        onClick={() => toggleSet(setExpanded, item.id)}
                        className="pointer-events-auto text-[9.5px] font-semibold text-white/70 underline decoration-white/30 underline-offset-2 transition hover:text-white"
                      >
                        {expanded.has(item.id) ? "Yopish" : "Batafsil"}
                      </button>
                    )}
                    <Link
                      to={`/destinations/${item.slug}`}
                      className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[9.5px] font-semibold text-white/85 backdrop-blur transition hover:bg-black/45"
                    >
                      <MapPin size={10} /> {item.place.split(",")[0]} safari
                    </Link>
                    <span className="inline-flex items-center gap-1 text-[9.5px] text-white/60">
                      <Music2 size={10} /> Original audio · {item.author}
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-[max(104px,calc(env(safe-area-inset-bottom)+96px))] right-3 z-20 flex flex-col items-center gap-4 lg:bottom-6 lg:right-3">
                  <RailButton
                    label="Yoqdi"
                    count={item.likes + (isLiked ? 1 : 0)}
                    active={isLiked}
                    onClick={() => toggleSet(setLiked, item.id)}
                  >
                    <Heart size={20} className={isLiked ? "fill-brand-300" : ""} />
                  </RailButton>

                  <RailButton
                    label="Izohlar"
                    count={countFor(item)}
                    onClick={() => setCommentsFor(item.id)}
                  >
                    <MessageCircle size={20} />
                  </RailButton>

                  <RailButton label="Ulashish" onClick={() => share(item)}>
                    <Send size={19} />
                  </RailButton>

                  <RailButton
                    label={isSaved ? "Saqlangandan olib tashlash" : "Saqlash"}
                    active={isSaved}
                    onClick={() => toggleSet(setSaved, item.id)}
                  >
                    <Bookmark size={19} className={isSaved ? "fill-brand-300" : ""} />
                  </RailButton>

                  <Link
                    to={`/destinations/${item.slug}`}
                    aria-label={`${item.place} sahifasi`}
                    className="group flex flex-col items-center gap-1 text-white transition"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-black/30 backdrop-blur-md transition group-hover:bg-black/50">
                      <MapPin size={19} />
                    </span>
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-2 lg:flex">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={active === 0}
          aria-label="Oldingi reel"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 disabled:opacity-25"
        >
          <ChevronUp size={18} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={active === items.length - 1}
          aria-label="Keyingi reel"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 disabled:opacity-25"
        >
          <ChevronDown size={18} />
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-[110px] left-1/2 z-[92] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold text-ink shadow-float lg:bottom-8">
          {toast}
        </div>
      )}

      {sheetReel && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
          onClick={() => setCommentsFor(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${sheetReel.title} izohlari`}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[26px] bg-paper text-ink sm:rounded-[26px]"
          >
            <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
              <div>
                <p className="text-[13px] font-bold">Izohlar</p>
                <p className="mt-0.5 text-[10px] text-ink-mute">
                  {countFor(sheetReel)} ta · {sheetReel.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommentsFor(null)}
                aria-label="Izohlarni yopish"
                className="grid h-9 w-9 place-items-center rounded-full bg-shell text-ink-soft"
              >
                <X size={15} />
              </button>
            </div>

            <div className="min-h-[120px] flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {listFor(sheetReel).length === 0 && (
                <p className="py-8 text-center text-[11.5px] text-ink-mute">
                  Birinchi izohni siz qoldiring.
                </p>
              )}
              {listFor(sheetReel).map((comment) => (
                <div key={comment.id} className="flex items-start gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-shell text-[10px] font-bold text-ink-soft">
                    {initials(comment.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold">
                      {comment.name}{" "}
                      <span className="ml-1 text-[9.5px] font-medium text-ink-mute">
                        {comment.time}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={submitComment}
              className="border-t border-black/[0.07] bg-white px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <input
                  value={commentName}
                  onChange={(event) => setCommentName(event.target.value)}
                  aria-label="Ismingiz"
                  className="h-9 w-[86px] shrink-0 rounded-full border border-ink/10 px-3 text-[11px] outline-none focus:border-brand/50"
                  placeholder="Ism"
                />
                <input
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  aria-label="Izoh"
                  className="h-9 min-w-0 flex-1 rounded-full border border-ink/10 px-3.5 text-[11.5px] outline-none focus:border-brand/50"
                  placeholder="Izoh yozing…"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition disabled:opacity-40"
                  aria-label="Izohni yuborish"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <h1 className="sr-only">Wandora Tour reels</h1>
    </div>
  );
}
