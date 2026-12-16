import { Link } from "react-router-dom";
import { ArrowRight, Send, Sparkles } from "lucide-react";
import PostCard from "../components/PostCard";
import usePageTitle from "../hooks/usePageTitle";
import { useApp } from "../store/AppContext";

export default function News() {
  usePageTitle("Yangiliklar");
  const { newsPosts: posts, channel } = useApp();
  const channelUrl =
    channel?.url || `https://t.me/${String(channel?.handle || "").replace(/^@/, "")}`;
  const [featured, ...rest] = posts;

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <div className="mx-auto w-full max-w-[480px] px-5 pt-[max(26px,env(safe-area-inset-top))] sm:max-w-[640px] md:max-w-[760px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
            — Kanal va sayt
          </p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <h1 className="text-[28px] font-bold leading-none tracking-[-0.045em]">
              Yangiliklar
            </h1>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-ink-mute">
            {channel.handle} kanalidagi postlar — saytda ham shu yerda.
          </p>

          {posts.length === 0 ? (
            <div className="mt-6 rounded-[26px] border border-dashed border-ink/15 bg-white/60 px-6 py-12 text-center">
              <Sparkles size={22} className="mx-auto text-brand" />
              <h2 className="mt-3 text-[16px] font-bold">Hozircha post yo‘q</h2>
              <p className="mt-1.5 text-[12px] text-ink-mute">
                {channel.handle} kanaliga rasm tashlang — post shu yerda o‘zi paydo bo‘ladi.
              </p>
              <a
                href={channelUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
              >
                Kanalni ochish <ArrowRight size={14} />
              </a>
            </div>
          ) : (
            <>
              {featured && (
                <div className="mt-6">
                  <PostCard post={featured} />
                </div>
              )}
              <div className="mt-3 space-y-2.5">
                {rest.map((post) => (
                  <PostCard key={post.id} post={post} variant="row" />
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-[20px] bg-white p-3.5 ring-line">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <Send size={15} />
                </span>
                <p className="text-[11px] leading-relaxed text-ink-mute">
                  Materiallar {channel.handle} kanaliga va saytga bir vaqtda chiqadi.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
                — Kanal va sayt
              </p>
              <h1 className="mt-3 text-[48px] font-bold leading-none tracking-[-0.05em]">
                Yangiliklar
              </h1>
              <p className="mt-3 max-w-[520px] text-[13.5px] leading-relaxed text-ink-mute">
                {channel.handle} kanaliga chiqqan materiallar. Kanalga rasm tashlansa,
                post avtomatik saytda ham paydo bo‘ladi.
              </p>
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="mx-auto mt-10 max-w-[560px] rounded-[28px] border border-dashed border-ink/15 bg-white/60 px-8 py-14 text-center">
              <Sparkles size={24} className="mx-auto text-brand" />
              <h2 className="mt-4 text-[20px] font-bold tracking-[-0.03em]">Hozircha post yo‘q</h2>
              <p className="mt-2 text-[12.5px] text-ink-mute">
                {channel.handle} kanaliga rasm tashlanishi bilan post shu yerda ko‘rinadi —
                qo‘lda hech narsa qilish kerak emas.
              </p>
              <a
                href={channelUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-[12.5px] font-semibold text-white"
              >
                Kanalni ochish <ArrowRight size={15} />
              </a>
            </div>
          ) : (
            <div className="mt-9 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
              {featured && <PostCard post={featured} className="min-h-[440px]" />}
              <div className="flex flex-col gap-3">
                {rest.slice(0, 4).map((post) => (
                  <PostCard key={post.id} post={post} variant="row" className="bg-white" />
                ))}
                <div className="flex items-center gap-3 rounded-[22px] bg-ink p-4 text-white">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand">
                    <Send size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold">{channel.title}</p>
                    <p className="truncate text-[10.5px] text-white/55">
                      {channel.handle} · sayt + kanal
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {rest.length > 4 && (
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(4).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
