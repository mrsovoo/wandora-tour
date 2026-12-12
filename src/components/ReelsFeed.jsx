import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Compass,
  Heart,
  Loader2,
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
import { getDestination } from "../data/travel";
import {
  addComment as apiAddComment,
  fetchComments,
  setReelLike,
} from "../lib/reelsApi";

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
  const n = Number(value || 0);
  if (n >= 10000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")}k`;
  return `${n}`;
}

const TONES = [
  "from-brand to-brand-800",
  "from-[#f97362] to-[#c2410c]",
  "from-[#8b5cf6] to-[#4c1d95]",
  "from-[#10b981] to-[#065f46]",
  "from-[#f5b544] to-[#b45309]",
  "from-[#ec4899] to-[#9d174d]",
];

function toneFor(name) {
  let hash = 0;
  for (const char of String(name || "")) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return TONES[hash % TONES.length];
}

function timeAgo(iso) {
  if (!iso) return "hozir";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "hozir";
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (minutes < 1) return "hozir";
  if (minutes < 60) return `${minutes} daq`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} soat`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} kun`;
  return `${Math.round(days / 7)} hafta`;
}

function RailButton({ label, count, active, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group flex flex-col items-center gap-1 text-white transition active:scale-90"
    >
      <span
        className={`grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-black/30 backdrop-blur-md transition group-hover:bg-black/50 ${
          active ? "text-brand-300" : "text-white"
        }`}
      >
        {children}
      </span>
      {count !== undefined && (
        <span className="text-[10px] font-semibold tabular-nums text-white/85 drop-shadow">
          {formatCount(count)}
        </span>
      )}
    </button>
  );
}

function CaptionText({ id, caption, expanded, onToggle, report }) {
  const ref = useRef(null);

  // "Batafsil" only appears when the text is really cut off.
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      if (expanded) return;
      report(id, node.scrollHeight - node.clientHeight > 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [id, caption, expanded, report]);

  return (
    <p
      ref={ref}
      onClick={onToggle}
      className={`mt-2.5 max-w-[86%] cursor-pointer text-[12px] leading-relaxed text-white/90 drop-shadow-sm ${
        expanded ? "" : "line-clamp-2"
      }`}
    >
      {caption}
    </p>
  );
}

function FeedSkeleton() {
  return (
    <div className="relative grid h-[100dvh] place-items-center bg-black text-white lg:h-[calc(100dvh-78px)]">
      <div className="flex flex-col items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/10">
          <Loader2 size={22} className="animate-spin" />
        </span>
        <p className="text-[11px] font-semibold tracking-wide text-white/60">
          Reels yuklanmoqda…
        </p>
      </div>
    </div>
  );
}

export default function ReelsFeed({
  items = [],
  startId = null,
  source = "demo",
  loading = false,
}) {
  const isNeon = source === "neon";

  const startIndex = useMemo(() => {
    const found = items.findIndex((item) => item.id === startId);
    return found < 0 ? 0 : found;
  }, [items, startId]);

  const scrollerRef = useRef(null);
  const slideRefs = useRef([]);
  const videoRefs = useRef([]);
  const sheetInputRef = useRef(null);
  const sheetListRef = useRef(null);
  const lastTapRef = useRef(0);
  const burstTimerRef = useRef(null);

  const [active, setActive] = useState(startIndex);
  // Ovoz doim yoniq boshlanadi. Brauzer ovoqli autoplay'ni to'ssa, jim rejimda
  // davom etamiz va birinchi tegishda ovozni o'zi yoqadi (`soundBlocked`).
  const [muted, setMuted] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [likeMap, setLikeMap] = useState(() => new Map());
  const [saved, setSaved] = useState(() => new Set());
  const [expanded, setExpanded] = useState(() => new Set());
  const [overflowMap, setOverflowMap] = useState({});
  const [commentMap, setCommentMap] = useState({});
  const [commentCounts, setCommentCounts] = useState({});
  const [sheetId, setSheetId] = useState(null);
  const [sheet, setSheet] = useState({ loading: false, error: "", items: [] });
  const [commentName, setCommentName] = useState("Siz");
  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [burst, setBurst] = useState(null);
  const [toast, setToast] = useState("");

  const reel = items[active];

  // Server counts are the truth: a freshly published reel arrives with 0/0.
  useEffect(() => {
    setLikeMap(
      new Map(
        items.map((item) => [
          item.id,
          { likes: Number(item.likes || 0), liked: Boolean(item.liked) },
        ])
      )
    );
    setCommentCounts(
      Object.fromEntries(items.map((item) => [item.id, Number(item.commentCount || 0)]))
    );
  }, [items]);

  useEffect(() => {
    if (active > items.length - 1) setActive(0);
  }, [active, items.length]);

  // Start on the reel requested in ?start=... (after layout is measured).
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || loading) return undefined;
    const jump = () => {
      scroller.scrollTop = startIndex * scroller.clientHeight;
    };
    jump();
    const frame = requestAnimationFrame(jump);
    return () => cancelAnimationFrame(frame);
  }, [startIndex, loading]);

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
  }, [items.length, loading]);

  // Only the reel in view plays; the rest stay paused and rewind.
  useEffect(() => {
    const silent = muted || soundBlocked;
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      video.muted = silent;
      if (index === active) {
        const played = video.play();
        if (played?.catch) {
          played.catch(() => {
            // Ovozli autoplay to'sildi — jim rejimda qo'yamiz, keyin birinchi
            // tegishda ovozni yoqamiz (pastdagi `unlock` effekti).
            if (!silent) {
              video.muted = true;
              setSoundBlocked(true);
              video.play().catch(() => setPaused(true));
              return;
            }
            setPaused(true);
          });
        }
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
    if (reel && window.history?.replaceState && !loading) {
      window.history.replaceState(null, "", `/reels?start=${reel.id}`);
    }
  }, [active, muted, soundBlocked, reel, loading]);

  // One-time swipe hint.
  useEffect(() => {
    try {
      if (localStorage.getItem("wandora:reels-hint")) return undefined;
      setHintVisible(true);
      const timer = setTimeout(() => {
        setHintVisible(false);
        localStorage.setItem("wandora:reels-hint", "1");
      }, 3600);
      return () => clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, []);

  // Ovoz bloklangan bo'lsa — foydalanuvchining birinchi harakati ovozni yoqadi.
  useEffect(() => {
    if (!soundBlocked) return undefined;
    const unlock = () => {
      setSoundBlocked(false);
      setMuted(false);
      const video = videoRefs.current[active];
      if (video) {
        video.muted = false;
        video.play().catch(() => {});
      }
    };
    const options = { capture: true, once: true };
    window.addEventListener("pointerdown", unlock, options);
    window.addEventListener("touchstart", unlock, options);
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("touchstart", unlock, { capture: true });
      window.removeEventListener("keydown", unlock);
    };
  }, [soundBlocked, active]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setSheetId(null);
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
  }, [active, items.length]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => () => clearTimeout(burstTimerRef.current), []);

  useEffect(() => {
    if (!sheetId) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sheetId]);

  // Neon comments are fetched per reel; demo comments live in the bundle.
  useEffect(() => {
    setSheet({ loading: false, error: "", items: [] });
    setCommentText("");
    if (!sheetId || !isNeon) return undefined;

    let alive = true;
    setSheet({ loading: true, error: "", items: [] });
    fetchComments(sheetId)
      .then(({ comments, commentCount }) => {
        if (!alive) return;
        setSheet({ loading: false, error: "", items: comments });
        setCommentCounts((current) => ({ ...current, [sheetId]: commentCount }));
      })
      .catch((error) => {
        if (!alive) return;
        setSheet({
          loading: false,
          error: error?.code === "database_not_configured" ? "demo" : "offline",
          items: [],
        });
      });
    return () => {
      alive = false;
    };
  }, [sheetId, isNeon]);

  useEffect(() => {
    if (!sheetId) return;
    const timer = setTimeout(() => sheetInputRef.current?.focus({ preventScroll: true }), 220);
    return () => clearTimeout(timer);
  }, [sheetId]);

  // Yangi izoh qo'shilganda ro'yxat oxiriga tushamiz (Instagram odati).
  useEffect(() => {
    const node = sheetListRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [sheet.items.length, sheetId]);

  const reportOverflow = useCallback((id, needs) => {
    setOverflowMap((current) => (current[id] === needs ? current : { ...current, [id]: needs }));
  }, []);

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

  const persistLike = async (item, next, previous) => {
    if (!isNeon) return;
    try {
      const result = await setReelLike(item.id, next.liked);
      setLikeMap((current) =>
        new Map(current).set(item.id, { likes: result.likes, liked: result.liked })
      );
    } catch {
      setLikeMap((current) => new Map(current).set(item.id, previous));
      setToast("Layk saqlanmadi — qayta urinib ko‘ring");
    }
  };

  const toggleLike = (item) => {
    const current = likeMap.get(item.id) || {
      likes: Number(item.likes || 0),
      liked: false,
    };
    const next = {
      likes: Math.max(0, current.likes + (current.liked ? -1 : 1)),
      liked: !current.liked,
    };
    setLikeMap((map) => new Map(map).set(item.id, next));
    persistLike(item, next, current);
  };

  const likeItem = (item) => {
    const current = likeMap.get(item.id) || { likes: Number(item.likes || 0), liked: false };
    if (!current.liked) toggleLike(item);
    setBurst(item.id);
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
      likeItem(item);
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

  const listFor = (item) => {
    if (isNeon && sheetId === item.id) return sheet.items;
    return [...(reelComments[item.id] || []), ...(commentMap[item.id] || [])];
  };

  const countFor = (item) =>
    Number(commentCounts[item.id] ?? item.commentCount ?? 0) +
    (isNeon ? 0 : commentMap[item.id]?.length || 0);

  const sheetReel = items.find((item) => item.id === sheetId);

  const submitComment = async (event) => {
    event.preventDefault();
    const value = commentText.trim();
    if (!value || !sheetReel || sending) return;
    const name = commentName.trim() || "Siz";

    if (isNeon) {
      setSending(true);
      try {
        const result = await apiAddComment(sheetReel.id, { name, text: value });
        setSheet((current) => ({ ...current, items: [...current.items, result.comment] }));
        setCommentCounts((current) => ({
          ...current,
          [sheetReel.id]: result.commentCount,
        }));
        setCommentText("");
      } catch {
        setToast("Izoh yuborilmadi — qayta urinib ko‘ring");
      } finally {
        setSending(false);
      }
      return;
    }

    const entry = { id: `local-${Date.now()}`, name, text: value, time: "hozir" };
    setCommentMap((current) => ({
      ...current,
      [sheetReel.id]: [...(current[sheetReel.id] || []), entry],
    }));
    setCommentText("");
  };

  if (loading) return <FeedSkeleton />;

  if (!items.length) {
    return (
      <div className="grid h-[100dvh] place-items-center bg-black px-6 text-center text-white lg:h-[calc(100dvh-78px)]">
        <div className="max-w-[320px]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/10">
            <Compass size={24} />
          </span>
          <h1 className="mt-4 text-[16px] font-bold">Hozircha reel yo‘q</h1>
          <p className="mt-2 text-[12px] leading-relaxed text-white/60">
            Operatorlar Telegram kanallariga video tashlashi bilan kliplar shu yerda
            paydo bo‘ladi.
          </p>
          <Link
            to="/tours"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-[12px] font-bold text-white"
          >
            Safarlarni ko‘rish
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-black text-white">
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
        {reel?.image && (
          <img
            key={reel.id}
            src={reel.image}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-125 object-cover opacity-25 blur-3xl transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar relative z-10 h-[100dvh] snap-y snap-mandatory overflow-y-scroll overscroll-contain lg:h-[calc(100dvh-78px)]"
      >
        {items.map((item, index) => {
          const isActive = index === active;
          const likeInfo = likeMap.get(item.id) || {
            likes: Number(item.likes || 0),
            liked: false,
          };
          const isSaved = saved.has(item.id);
          const isExpanded = expanded.has(item.id);
          const canExpand = overflowMap[item.id] || isExpanded;
          const destination = getDestination(item.slug);

          return (
            <section
              key={item.id}
              data-index={index}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              className="relative flex h-full w-full snap-start snap-always items-center justify-center"
            >
              <div className="relative h-full w-full overflow-hidden bg-black lg:h-[calc(100%-16px)] lg:w-auto lg:aspect-[9/16] lg:rounded-[26px] lg:shadow-[0_30px_90px_rgba(0,0,0,0.65)] lg:ring-1 lg:ring-white/10">
                {item.video ? (
                  <video
                    ref={(node) => {
                      videoRefs.current[index] = node;
                    }}
                    src={item.video}
                    poster={item.image || undefined}
                    muted={muted || soundBlocked}
                    loop
                    playsInline
                    preload={isActive ? "auto" : "none"}
                    aria-label={item.title}
                    onClick={() => tapVideo(item)}
                    onDoubleClick={() => likeItem(item)}
                    onWaiting={() => isActive && setBuffering(true)}
                    onPlaying={() => isActive && setBuffering(false)}
                    onCanPlay={() => isActive && setBuffering(false)}
                    onTimeUpdate={(event) => {
                      if (!isActive) return;
                      const video = event.currentTarget;
                      if (video.duration) setProgress(video.currentTime / video.duration);
                    }}
                    onPlay={() => isActive && setPaused(false)}
                    onPause={() => isActive && setPaused(true)}
                    style={{ objectPosition: item.position || "50% 50%" }}
                    className="h-full w-full cursor-pointer object-cover"
                  />
                ) : item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ objectPosition: item.position || "50% 50%" }}
                    className={`h-full w-full object-cover ${isActive ? "reel-drift" : ""}`}
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand-900 via-ink to-black">
                    <span className="text-[11px] font-semibold text-white/50">Klip yuklanmoqda…</span>
                  </div>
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
                    <span className="text-[10px] font-semibold tabular-nums text-white/60">
                      {index + 1}/{items.length}
                    </span>
                    {source !== "neon" && (
                      <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-200 backdrop-blur-md">
                        demo
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      // Bu tugma ham "foydalanuvchi harakati" — bloklangan ovozni ochadi.
                      if (soundBlocked) {
                        setSoundBlocked(false);
                        setMuted(false);
                        const video = videoRefs.current[active];
                        if (video) {
                          video.muted = false;
                          video.play().catch(() => {});
                        }
                        return;
                      }
                      setMuted((value) => !value);
                    }}
                    aria-label={muted || soundBlocked ? "Ovozni yoqish" : "Ovozni o‘chirish"}
                    className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55 active:scale-90"
                  >
                    {muted || soundBlocked ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                </div>

                {buffering && isActive && !paused && (
                  <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                    <Loader2 size={30} className="animate-spin text-white/80" />
                  </div>
                )}

                {burst === item.id && (
                  <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
                    <Heart
                      size={112}
                      className="reel-burst fill-white text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                )}

                {soundBlocked && isActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setSoundBlocked(false);
                      setMuted(false);
                      const video = videoRefs.current[active];
                      if (video) {
                        video.muted = false;
                        video.play().catch(() => {});
                      }
                    }}
                    className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-2.5 text-[11.5px] font-semibold text-white backdrop-blur-md transition active:scale-95"
                  >
                    <Volume2 size={15} />
                    Ovozni yoqish
                  </button>
                )}

                {paused && isActive && !buffering && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-10 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md"
                  >
                    <Play size={26} className="ml-1 fill-white" />
                  </div>
                )}

                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 pb-[max(96px,calc(env(safe-area-inset-bottom)+88px))] pt-16 lg:px-5 lg:pb-6 ${
                    isActive ? "reel-in" : ""
                  }`}
                >
                  {/* Profil bloki yo‘q: faqat kichik kanal yozuvi va joy. */}
                  <div className="pointer-events-auto flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-white/85">
                    {item.authorChannel ? (
                      <a
                        href={`https://t.me/${String(item.authorChannel).replace(/^@/, "")}`}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1 text-white/85 underline decoration-white/25 underline-offset-2 transition hover:text-white"
                      >
                        {item.authorChannel.startsWith("@")
                          ? item.authorChannel
                          : `@${item.authorChannel}`}
                        {item.authorVerified && (
                          <BadgeCheck
                            size={12}
                            className="shrink-0 fill-brand text-white"
                            aria-label="Tasdiqlangan operator"
                          />
                        )}
                      </a>
                    ) : null}
                    {item.place ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/55">
                        {item.authorChannel && <span className="text-white/25">·</span>}
                        <MapPin size={10} />
                        {String(item.place).split(",")[0]}
                      </span>
                    ) : null}
                  </div>

                  <CaptionText
                    id={item.id}
                    caption={item.caption}
                    expanded={isExpanded}
                    onToggle={() => toggleSet(setExpanded, item.id)}
                    report={reportOverflow}
                  />

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {canExpand && (
                      <button
                        type="button"
                        onClick={() => toggleSet(setExpanded, item.id)}
                        className="pointer-events-auto text-[9.5px] font-semibold text-white/70 underline decoration-white/30 underline-offset-2 transition hover:text-white"
                      >
                        {isExpanded ? "Yopish" : "Batafsil"}
                      </button>
                    )}
                    {destination && (
                      <Link
                        to={`/destinations/${item.slug}`}
                        className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[9.5px] font-semibold text-white/85 backdrop-blur transition hover:bg-black/45"
                      >
                        <MapPin size={10} /> {String(item.place).split(",")[0]} safari
                      </Link>
                    )}
                    <span className="inline-flex items-center gap-1 text-[9.5px] text-white/55">
                      <Music2 size={10} /> Original audio
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-[max(104px,calc(env(safe-area-inset-bottom)+96px))] right-3 z-20 flex flex-col items-center gap-4 lg:bottom-6 lg:right-3">
                  <RailButton
                    label="Yoqdi"
                    count={likeInfo.likes}
                    active={likeInfo.liked}
                    onClick={() => toggleLike(item)}
                  >
                    <Heart
                      size={20}
                      className={`transition-transform duration-200 ${
                        likeInfo.liked ? "scale-110 fill-brand-300" : ""
                      }`}
                    />
                  </RailButton>

                  <RailButton label="Izohlar" count={countFor(item)} onClick={() => setSheetId(item.id)}>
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

                  {destination ? (
                    <Link
                      to={`/destinations/${item.slug}`}
                      aria-label={`${item.place} sahifasi`}
                      className="group flex flex-col items-center gap-1 text-white transition active:scale-90"
                    >
                      <span className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-black/30 backdrop-blur-md transition group-hover:bg-black/50">
                        <MapPin size={19} />
                      </span>
                    </Link>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 lg:flex">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={active === 0}
          aria-label="Oldingi reel"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 active:scale-90 disabled:opacity-25"
        >
          <ChevronUp size={18} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={active === items.length - 1}
          aria-label="Keyingi reel"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 active:scale-90 disabled:opacity-25"
        >
          <ChevronDown size={18} />
        </button>
      </div>

      {hintVisible && (
        <div className="pointer-events-none absolute bottom-[240px] left-1/2 z-20 flex -translate-x-1/2 animate-pulse flex-col items-center gap-1 rounded-2xl border border-white/15 bg-black/50 px-4 py-2 text-center text-[10px] font-semibold text-white/80 backdrop-blur-md lg:hidden">
          <ChevronUp size={14} />
          Keyingi reel — yuqoriga suring
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[110px] left-1/2 z-[92] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold text-ink shadow-float lg:bottom-8"
        >
          {toast}
        </div>
      )}

      {sheetReel && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
          onClick={() => setSheetId(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${sheetReel.title} izohlari`}
            onClick={(event) => event.stopPropagation()}
            className="sheet-in flex max-h-[88vh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] bg-paper text-ink shadow-[0_-24px_70px_rgba(0,0,0,0.4)] sm:max-h-[78vh] sm:rounded-[28px] sm:shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" />

            <div className="flex items-center gap-3 px-5 pb-3 pt-3">
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.02em]">
                  Izohlar
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold tabular-nums text-brand-700">
                    {formatCount(countFor(sheetReel))}
                  </span>
                </h2>
                <p className="mt-0.5 truncate text-[10.5px] text-ink-mute">{sheetReel.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSheetId(null)}
                aria-label="Izohlarni yopish"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-shell text-ink-soft transition hover:bg-ink/10 active:scale-90"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3 border-y border-black/[0.06] bg-white/70 px-5 py-2.5">
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[12px] bg-ink">
                {sheetReel.image ? (
                  <img src={sheetReel.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-white/60">
                    <Play size={14} />
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-[11.5px] font-semibold">
                  {sheetReel.author}
                  {sheetReel.authorVerified && (
                    <BadgeCheck size={12} className="shrink-0 fill-brand text-white" />
                  )}
                </p>
                <p className="truncate text-[10.5px] text-ink-mute">
                  {sheetReel.caption || sheetReel.title}
                </p>
              </div>
            </div>

            <div
              ref={sheetListRef}
              className="no-scrollbar min-h-[150px] flex-1 overflow-y-auto overscroll-contain px-5 py-4"
            >
              {sheet.loading && (
                <div className="space-y-4 py-1">
                  {[0, 1, 2, 3].map((row) => (
                    <div key={row} className="flex items-start gap-3">
                      <span className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-shell" />
                      <div className="flex-1 space-y-1.5 pt-0.5">
                        <span className="block h-2.5 w-28 animate-pulse rounded-full bg-shell" />
                        <span className="block h-2.5 w-full animate-pulse rounded-full bg-shell" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!sheet.loading && sheet.error && (
                <div className="py-10 text-center">
                  <p className="text-[12px] font-semibold">Izohlarni yuklab bo‘lmadi</p>
                  <p className="mt-1 text-[11px] text-ink-mute">Internetni tekshirib, qayta urinib ko‘ring.</p>
                </div>
              )}

              {!sheet.loading && !sheet.error && listFor(sheetReel).length === 0 && (
                <div className="py-10 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <MessageCircle size={20} />
                  </span>
                  <p className="mt-3 text-[12.5px] font-semibold">Hozircha izoh yo‘q</p>
                  <p className="mt-1 text-[11px] text-ink-mute">
                    Birinchi bo‘lib fikringizni yozing — operator ko‘radi.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                {listFor(sheetReel).map((comment) => (
                  <div key={comment.id} className="flex items-start gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${toneFor(
                        comment.name
                      )} text-[10.5px] font-bold text-white`}
                    >
                      {initials(comment.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-[11.5px] font-semibold">
                        <span className="truncate">{comment.name}</span>
                        <span className="text-[9.5px] font-medium text-ink-mute">
                          {comment.time || timeAgo(comment.createdAt)}
                        </span>
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-ink-soft">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={submitComment}
              className="border-t border-black/[0.07] bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${toneFor(
                    commentName || "Siz"
                  )} text-[10.5px] font-bold text-white`}
                >
                  {initials(commentName || "Siz")}
                </span>
                <input
                  ref={sheetInputRef}
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  aria-label="Izoh"
                  maxLength={280}
                  className="h-10 min-w-0 flex-1 rounded-full border border-ink/10 bg-shell/60 px-4 text-[12px] outline-none transition placeholder:text-ink-mute/70 focus:border-brand/50 focus:bg-white"
                  placeholder="Izoh yozing…"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || sending}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-700 active:scale-90 disabled:bg-ink/10 disabled:text-ink-mute"
                  aria-label="Izohni yuborish"
                >
                  {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 pl-11">
                <input
                  value={commentName}
                  onChange={(event) => setCommentName(event.target.value)}
                  aria-label="Ismingiz"
                  maxLength={40}
                  placeholder="Ismingiz"
                  className="h-7 w-[130px] rounded-full border border-ink/10 bg-white px-3 text-[10.5px] outline-none transition focus:border-brand/50"
                />
                <span className="text-[9.5px] font-medium tabular-nums text-ink-mute">
                  {commentText.length > 200 ? `${280 - commentText.length}` : ""}
                </span>
              </div>
            </form>
          </div>
        </div>
      )}

      <h1 className="sr-only">Wandora Tour reels</h1>
    </div>
  );
}
