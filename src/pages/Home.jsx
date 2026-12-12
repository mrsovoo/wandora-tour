import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Leaf, MapPin, Menu, PenLine, Search, Star, Users } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import usePageTitle from "../hooks/usePageTitle";
import FilterChips from "../components/FilterChips";
import FiltersSheet from "../components/FiltersSheet";
import MobileSearchBar from "../components/MobileSearchBar";
import MobileMenu from "../components/MobileMenu";
import SmartImage from "../components/SmartImage";
import TourCard from "../components/TourCard";
import PostCard from "../components/PostCard";
import ReelCard from "../components/ReelCard";
import TravelerCard from "../components/TravelerCard";
import HeartButton from "../components/HeartButton";
import { destinations, regions, tours } from "../data/travel";
import useReels from "../hooks/useReels";
import { travelers } from "../data/travelers";
import { useApp } from "../store/AppContext";

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function sortList(list, sort) {
  if (sort === "Reyting bo‘yicha") {
    return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }
  if (sort === "Narx: arzondan qimmatga") {
    return [...list].sort((a, b) => a.price - b.price);
  }
  return list;
}

function matchesQuery(destination, query) {
  if (!query) return true;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [destination.city, destination.country, destination.region, destination.tagline]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */
/* ------------------------------------------------------------------ */

function FeaturedCard({ destination }) {
  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className="relative block aspect-[0.785] overflow-hidden rounded-[30px] bg-ink shadow-card"
    >
      <SmartImage
        src={destination.cover}
        alt={`${destination.city}, ${destination.country}`}
        position={destination.position}
        className="absolute inset-0"
        imgClassName="scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />

      <HeartButton
        id={`dest:${destination.slug}`}
        className="absolute right-3.5 top-3.5 z-20 h-10 w-10"
      />

      <div className="absolute inset-x-0 bottom-0 z-10 p-4">
        <p className="text-[11.5px] font-medium text-white/75">{destination.country}</p>
        <h3 className="mt-0.5 text-[30px] font-bold leading-none tracking-[-0.035em] text-white">
          {destination.city}
        </h3>
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white/95 px-2.5 text-[11px] font-bold text-ink">
            <Star size={10} className="fill-ink text-ink" />
            {destination.rating.toFixed(1)}
          </span>
          <span className="text-[11px] text-white/75">{destination.reviews} sharh</span>
        </div>

        <div className="mt-3 flex h-[46px] items-center justify-between rounded-full border border-white/25 bg-white/15 pl-5 pr-1.5 backdrop-blur-md">
          <span className="text-[12.5px] font-semibold tracking-[0.01em] text-white">
            Batafsil
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
            <ArrowUpRight size={16} strokeWidth={2.3} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function FeaturedCarousel({ items }) {
  const scroller = useRef(null);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const firstReal = node.querySelector('[data-real="true"]');
    if (!firstReal) return;
    const nodeRect = node.getBoundingClientRect();
    const cardRect = firstReal.getBoundingClientRect();
    const left =
      node.scrollLeft +
      cardRect.left -
      nodeRect.left -
      (nodeRect.width - cardRect.width) / 2;
    node.scrollTo({ left: Math.max(0, Math.round(left)), behavior: "auto" });
  }, []);

  const loop =
    items.length > 1 ? [items[items.length - 1], ...items, items[0]] : items;

  return (
    <div className="-mx-5">
      <div
        ref={scroller}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[7%] py-1"
      >
        {loop.map((destination, index) => (
          <div
            key={`${destination.slug}-${index}`}
            data-real={index > 0 && index <= items.length}
            className="w-[86vw] max-w-[420px] shrink-0 snap-center"
          >
            <FeaturedCard destination={destination} />
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileHome({ feed }) {
  usePageTitle();
  const navigate = useNavigate();
  const { posts, user } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [region, setRegion] = useState("Osiyo");
  const [sort, setSort] = useState("Tavsiya etilgan");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const items = useMemo(
    () => sortList(destinations.filter((item) => item.region === region), sort),
    [region, sort]
  );

  const upcoming = tours.slice(0, 4);

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 sm:max-w-[640px] md:max-w-[760px] pt-[max(26px,env(safe-area-inset-top))]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-[25px] font-bold leading-none tracking-[-0.04em]">
              {user ? `Salom, ${user.name.split(" ")[0]}` : "Xush kelibsiz"}
            </h1>
            <p className="mt-2 text-[12.5px] font-medium text-ink-mute">
              {user ? "Keyingi safaringiz shu yerda boshlanadi" : "Keyingi safaringizni birga tanlaymiz"}
            </p>
          </div>
          <div className="mt-0.5 flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Menyuni ochish"
              className="grid h-[46px] w-[46px] place-items-center rounded-full bg-white text-ink ring-1 ring-black/[0.06] transition active:scale-95"
            >
              <Menu size={18} />
            </button>
            {user ? (
              <Link
                to="/profile"
                aria-label="Profilingiz"
                className="grid h-[52px] w-[52px] place-items-center rounded-full bg-brand text-[15px] font-bold text-white ring-1 ring-black/[0.04]"
              >
                {user.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("")}
              </Link>
            ) : (
              <Link
                to="/kirish"
                className="flex h-[46px] items-center rounded-full bg-ink px-4 text-[11px] font-semibold text-white"
              >
                Kirish
              </Link>
            )}
          </div>
        </div>

        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

        <div className="mt-6">
          <MobileSearchBar
            value={query}
            onChange={setQuery}
            onSubmit={() =>
              navigate(
                query.trim() ? `/tours?q=${encodeURIComponent(query.trim())}` : "/tours"
              )
            }
            onFilter={() => setFiltersOpen(true)}
          />
        </div>

        <div className="mt-7 flex items-end justify-between">
          <h2 className="text-[20px] font-bold tracking-[-0.035em]">
            Yangi ufqlar
          </h2>
        </div>

        <FilterChips
          items={regions}
          value={region}
          onChange={setRegion}
          className="-mx-5 mt-3.5 px-5"
        />

        <div className="mt-4 sm:hidden">
          <FeaturedCarousel key={`${region}-${sort}`} items={items} />
        </div>

        <div className="mt-4 hidden gap-3 sm:grid sm:grid-cols-2 md:grid-cols-3">
          {items.map((destination) => (
            <DestinationCard
              key={destination.slug}
              destination={destination}
              className="aspect-[3/3.6]"
            />
          ))}
        </div>

        <div className="mt-8 flex items-end justify-between">
          <h2 className="text-[20px] font-bold tracking-[-0.035em]">Kelgusi sayohatlar</h2>
          <Link
            to="/tours"
            className="text-[12px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
          >
            Barchasi
          </Link>
        </div>

        <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {upcoming.map((tour) => (
            <TourCard key={tour.id} tour={tour} variant="rail" />
          ))}
        </div>

        <Link
          to="/tours"
          className="mt-7 flex h-[52px] items-center justify-between rounded-full bg-white pl-5 pr-1.5 ring-line"
        >
          <span className="text-[12.5px] font-semibold">
            Barcha {destinations.length} yo‘nalish
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
            <ArrowRight size={16} />
          </span>
        </Link>

        <div className="mt-9 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — Reels
            </p>
            <h2 className="mt-1.5 text-[20px] font-bold tracking-[-0.035em]">
              Harakatdagi sayohat
            </h2>
          </div>
          <Link
            to="/reels"
            className="text-[12px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
          >
            Barchasi
          </Link>
        </div>

        <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {feed.length === 0 ? (
            <Link
              to="/studio"
              className="flex min-h-[92px] w-full items-center justify-center rounded-2xl border border-dashed border-ink/15 text-[12px] font-semibold text-ink-mute"
            >
              Birinchi reelni studiyadan joylang
            </Link>
          ) : (
            feed.slice(0, 5).map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                variant="rail"
                onOpen={(item) => navigate(`/reels?start=${item.id}`)}
              />
            ))
          )}
        </div>

        <div className="mt-9 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — Sayohatchilar
            </p>
            <h2 className="mt-1.5 text-[20px] font-bold tracking-[-0.035em]">
              Kim qayerga yo‘l olgan
            </h2>
          </div>
          <Link
            to="/travelers"
            className="text-[12px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
          >
            Barchasi
          </Link>
        </div>

        <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {travelers.slice(0, 5).map((traveler) => (
            <TravelerCard key={traveler.id} traveler={traveler} variant="rail" />
          ))}
        </div>

        <div className="mt-9 flex items-end justify-between">
          <h2 className="text-[20px] font-bold tracking-[-0.035em]">Yangiliklar</h2>
          <Link
            to="/news"
            className="text-[12px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
          >
            Barchasi
          </Link>
        </div>

        <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {posts.slice(0, 4).map((post) => (
            <PostCard key={post.id} post={post} variant="rail" />
          ))}
        </div>

        <Link
          to="/studio"
          className="mt-4 flex items-center gap-3 rounded-[20px] border border-brand/20 bg-brand-50/70 p-3.5"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white">
            <PenLine size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11.5px] font-bold text-brand-800">
              Kontent studiyasi
            </span>
            <span className="block text-[10px] text-brand-700/80">
              Post yozing — sayt va Telegram kanalga chiqadi
            </span>
          </span>
          <ArrowUpRight size={15} className="shrink-0 text-brand-700" />
        </Link>
      </div>

      <FiltersSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        region={region}
        sort={sort}
        onApply={(nextRegion, nextSort) => {
          setRegion(nextRegion);
          setSort(nextSort);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop                                                             */
/* ------------------------------------------------------------------ */

const heroStats = [
  { value: "28", label: "Mamlakatlar" },
  { value: "120+", label: "Tayyor marshrutlar" },
  { value: "4.9", label: "O‘rtacha reyting" },
  { value: "12k", label: "Shoshilmas sayohatchilar" },
];

const values = [
  {
    icon: MapPin,
    title: "Doim mahalliy",
    text: "Har bir safarni o‘sha yerda yashaydigan odam olib boradi — skript emas, ovoz kuchaytirgich emas.",
  },
  {
    icon: Users,
    title: "Kichik guruhlar",
    text: "Ko‘pi bilan o‘n ikki kishi. Kichikroq avtobus, tinchroq dasturxon, yaxshiroq suhbat.",
  },
  {
    icon: Leaf,
    title: "Shoshilmasdan",
    text: "Kamroq to‘xtash, uzoqroq qolish. Beshta joyni suratga olishdan ko‘ra bittasini bilgan yaxshi.",
  },
];

function HeroSearch() {
  const navigate = useNavigate();
  const [where, setWhere] = useState("");
  const [when, setWhen] = useState("Istalgan vaqt");
  const [who, setWho] = useState("2 kishi");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        navigate(where.trim() ? `/tours?q=${encodeURIComponent(where.trim())}` : "/tours");
      }}
      className="mt-8 flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[28px] bg-white p-2 shadow-float"
    >
      <label className="flex h-[52px] min-w-[196px] items-center gap-2.5 rounded-[22px] px-4 transition hover:bg-shell/70">
        <MapPin size={17} className="shrink-0 text-ink-mute" />
        <span className="flex flex-col">
          <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-ink-mute">
            Qayerga
          </span>
          <input
            value={where}
            onChange={(event) => setWhere(event.target.value)}
            placeholder="Istalgan joy"
            aria-label="Qayerga"
            className="w-[124px] bg-transparent text-[12.5px] font-semibold text-ink outline-none"
          />
        </span>
      </label>

      <span className="hidden h-8 w-px bg-ink/10 sm:block" />

      <label className="hidden h-[52px] items-center gap-2.5 rounded-[22px] px-4 transition hover:bg-shell/70 sm:flex">
        <span className="flex flex-col">
          <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-ink-mute">
            Qachon
          </span>
          <select
            value={when}
            onChange={(event) => setWhen(event.target.value)}
            aria-label="Qachon"
            className="w-[116px] appearance-none bg-transparent text-[12.5px] font-semibold text-ink outline-none"
          >
            {["Istalgan vaqt", "Iyun 2026", "Iyul 2026", "Sentabr 2026"].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </span>
      </label>

      <span className="hidden h-8 w-px bg-ink/10 sm:block" />

      <label className="hidden h-[52px] items-center gap-2.5 rounded-[22px] px-4 transition hover:bg-shell/70 md:flex">
        <span className="flex flex-col">
          <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-ink-mute">
            Sayohatchilar
          </span>
          <select
            value={who}
            onChange={(event) => setWho(event.target.value)}
            aria-label="Sayohatchilar"
            className="w-[104px] appearance-none bg-transparent text-[12.5px] font-semibold text-ink outline-none"
          >
            {["1 kishi", "2 kishi", "2 kishi + 1 bola", "6 kishilik guruh"].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </span>
      </label>

      <button
        type="submit"
        className="ml-auto flex h-[52px] items-center gap-2 rounded-full bg-ink px-6 text-[12.5px] font-semibold text-white transition hover:bg-ink-soft"
      >
        <Search size={15} />
        Qidirish
      </button>
    </form>
  );
}

function DesktopHome({ feed }) {
  const { posts } = useApp();
  const navigate = useNavigate();
  const [region, setRegion] = useState("Hammasi");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");

  const list = useMemo(
    () =>
      destinations.filter(
        (destination) =>
          (region === "Hammasi" || destination.region === region) &&
          matchesQuery(destination, appliedQuery)
      ),
    [region, appliedQuery]
  );

  const isFeaturedLayout = region === "Hammasi" && !appliedQuery && list.length > 3;

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-6">
        {/* Hero */}
        <section className="relative h-[600px] overflow-hidden rounded-[38px] bg-ink xl:h-[640px]">
          <SmartImage
            src="/images/bali-hero.jpg"
            alt="Balida Ulun Danu Beratan ibodatxonasi"
            position="50% 52%"
            priority
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-black/10" />

          <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              Kichik guruhlarda sayohat
            </span>

            <h1 className="mt-6 max-w-[660px] text-[58px] font-bold leading-[1.0] tracking-[-0.045em] text-white xl:text-[68px]">
              Keyingi ufqingiz
              <br />
              sari yo‘l oling.
            </h1>

            <p className="mt-6 max-w-[470px] text-[14.5px] leading-relaxed text-white/80">
              Balida ibodatxona tonglari, Kiotoda chiroqli tor ko‘chalar, Samarqandda
              feruza gumbazlar. Biz shoshilmasdan rejalashtiramiz — mahalliy gidlar,
              uzoqroq qo‘nimlar, kamroq avtobus.
            </p>

            <HeroSearch />
          </div>

          <div className="absolute right-10 top-10 hidden w-[264px] rounded-[26px] border border-white/25 bg-ink/30 p-4 backdrop-blur-xl xl:block">
            <div className="flex items-center gap-3">
              <SmartImage
                src="/images/bali-temple.jpg"
                alt="Ulun Danu ibodatxonasi"
                className="h-[52px] w-[52px] shrink-0 rounded-[15px]"
              />
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">
                  Hafta safari
                </p>
                <p className="mt-0.5 truncate text-[13.5px] font-bold text-white">
                  Bali, Indoneziya
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
              <span className="flex items-center gap-1 text-[11px] font-semibold text-white">
                <Star size={11} className="fill-star text-star" /> 5.0
                <span className="ml-1 font-medium text-white/55">· 7 kun</span>
              </span>
              <Link
                to="/destinations/bali"
                aria-label="Balini ko‘rish"
                className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink transition hover:bg-brand hover:text-white"
              >
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mt-2 grid grid-cols-4 divide-x divide-ink/10 px-2 pb-2 pt-6">
          {heroStats.map((stat) => (
            <div key={stat.label} className="px-6 first:pl-2">
              <p className="text-[25px] font-extrabold tracking-[-0.03em]">{stat.value}</p>
              <p className="mt-1 text-[11px] font-medium text-ink-mute">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Explore */}
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Yangi ufqlar
              </p>
              <h2 className="mt-3 max-w-[560px] text-[40px] font-bold leading-[1.02] tracking-[-0.045em]">
                Aylanib o‘tishga arziydigan joylar.
              </h2>
              <p className="mt-3 max-w-[440px] text-[13.5px] leading-relaxed text-ink-mute">
                Qo‘lda tanlangan yo‘nalishlar, halol narxlar va shoshilmas tong
                uchun joy qoldirilgan sanalar.
              </p>
            </div>

            <Link
              to="/tours"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Barcha yo‘nalishlar
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <FilterChips
              items={["Hammasi", ...regions]}
              value={region}
              onChange={setRegion}
            />
            {(region !== "Hammasi" || appliedQuery) && (
              <button
                type="button"
                onClick={() => {
                  setRegion("Hammasi");
                  setAppliedQuery("");
                  setQuery("");
                }}
                className="h-10 rounded-full px-2 text-[11px] font-semibold text-ink-mute underline decoration-ink/25 underline-offset-4 transition hover:text-ink"
              >
                Filtrlarni tozalash
              </button>
            )}
            <span className="ml-auto text-[11px] font-medium text-ink-mute">
              {list.length} joy
            </span>
          </div>

          {list.length === 0 ? (
            <div className="mt-8 flex flex-col items-start gap-3 rounded-[28px] border border-dashed border-ink/15 bg-white/60 p-10">
              <p className="text-[20px] font-bold tracking-[-0.03em]">
                Hozircha bu yerda hech narsa yo‘q — lekin tez orada.
              </p>
              <p className="max-w-[420px] text-[13px] text-ink-mute">
                Biz yo‘nalishni faqat o‘zimiz ishonadigan mahalliy gid topilgandagina
                e’lon qilamiz. Boshqa hududni tanlab ko‘ring yoki barcha safarlarimizni
                ko‘ring.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRegion("Hammasi");
                  setAppliedQuery("");
                }}
                className="mt-1 flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
              >
                Barcha yo‘nalishlarni ko‘rsatish <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div
              className={`mt-6 grid gap-3.5 sm:grid-cols-2 ${
                isFeaturedLayout
                  ? "lg:grid-cols-4 lg:auto-rows-[234px]"
                  : "lg:grid-cols-3 lg:auto-rows-[356px]"
              }`}
            >
              {list.map((destination, index) => {
                const featured = isFeaturedLayout && index === 0;
                return (
                  <DestinationCard
                    key={destination.slug}
                    destination={destination}
                    featured={featured}
                    className={
                      featured
                        ? "min-h-[300px] sm:col-span-2 lg:row-span-2"
                        : isFeaturedLayout
                        ? "min-h-[234px]"
                        : "min-h-[300px]"
                    }
                  />
                );
              })}

              {isFeaturedLayout && (
                <Link
                  to="/tours"
                  className="group relative flex min-h-[234px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-6 text-white"
                >
                  <div className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-brand/20 blur-2xl transition group-hover:bg-brand/30" />
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/20 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white/70">
                      To‘liq ro‘yxat
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink transition group-hover:bg-brand group-hover:text-white">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <div>
                    <p className="text-[20px] font-bold leading-tight tracking-[-0.03em]">
                      28 mamlakat.
                      <br />
                      Bitta shoshilmas yo‘l.
                    </p>
                    <p className="mt-2 text-[11px] text-white/50">
                      Barcha yo‘nalishlarimizni ko‘ring
                    </p>
                  </div>
                </Link>
              )}
            </div>
          )}
        </section>

        {/* Tours */}
        <section className="mt-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Kelgusi sayohatlar
              </p>
              <h2 className="mt-3 text-[34px] font-bold tracking-[-0.045em]">
                Joy qolgan yaqin safarlar.
              </h2>
            </div>
            <Link
              to="/tours"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Barcha safarlar
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tours.slice(0, 3).map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </section>

        {/* Reels */}
        <section className="mt-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Reels
              </p>
              <h2 className="mt-3 text-[34px] font-bold tracking-[-0.045em]">
                Harakatdagi sayohat.
              </h2>
            </div>
            <Link
              to="/reels"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Barcha reels
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {feed.length === 0 ? (
              <Link
                to="/studio"
                className="col-span-full grid min-h-[140px] place-items-center rounded-3xl border border-dashed border-ink/15 text-[12.5px] font-semibold text-ink-mute"
              >
                Birinchi reelni studiyadan joylang
              </Link>
            ) : (
              feed.slice(0, 4).map((reel) => (
                <ReelCard key={reel.id} reel={reel} onOpen={(item) => navigate(`/reels?start=${item.id}`)} />
              ))
            )}
          </div>
        </section>

        {/* Travellers */}
        <section className="mt-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Sayohatchilar
              </p>
              <h2 className="mt-3 text-[34px] font-bold tracking-[-0.045em]">
                Kim qayerga yo‘l olgan.
              </h2>
              <p className="mt-3 max-w-[460px] text-[13px] leading-relaxed text-ink-mute">
                Har bir sayohatchi yo‘nalishini o‘zi tanlaydi. Faqat ism, joy va sana —
                telefon hech qachon ko‘rinmaydi.
              </p>
            </div>
            <Link
              to="/travelers"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Barchasi
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {travelers.slice(0, 3).map((traveler) => (
              <TravelerCard key={traveler.id} traveler={traveler} />
            ))}
          </div>
        </section>

        {/* News */}
        <section className="mt-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Kanal va sayt
              </p>
              <h2 className="mt-3 text-[34px] font-bold tracking-[-0.045em]">
                Yangiliklar va yangi marshrutlar.
              </h2>
            </div>
            <Link
              to="/news"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Barcha postlar
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>

        {/* Values */}
        <section id="about" className="mt-20 scroll-mt-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Nega Wandora
              </p>
              <h2 className="mt-3 text-[34px] font-bold leading-[1.05] tracking-[-0.045em]">
                Nafas olishga joy qoldiradigan sayohat.
              </h2>
              <p className="mt-4 max-w-[360px] text-[13.5px] leading-relaxed text-ink-mute">
                Wandorani shu sabab boshlaganmiz: safarning eng yaxshi qismlari
                hech qachon jadvalga sig‘maydi. Shuning uchun biz bo‘sh joylarni
                ataylab qoldiramiz.
              </p>
              <Link
                to="/tours"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12px] font-semibold text-white transition hover:bg-ink-soft"
              >
                Bizning hikoya <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {values.map(({ icon: Icon, title, text }, index) => (
                <div
                  key={title}
                  className="group rounded-[26px] border border-black/[0.05] bg-white p-7 transition duration-500 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-[15px] bg-shell text-ink">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <span className="text-[10px] font-bold tracking-[0.08em] text-ink-mute">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-[16px] font-bold tracking-[-0.025em]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-ink-mute">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-20 overflow-hidden rounded-[36px] bg-ink text-white">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center p-10 xl:p-14">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                — Keyingi hikoyangiz
              </p>
              <h2 className="mt-4 max-w-[440px] text-[36px] font-bold leading-[1.02] tracking-[-0.045em]">
                Qayerdadir sizni juda yaxshi bir tong kutmoqda.
              </h2>
              <p className="mt-4 max-w-[380px] text-[13px] leading-relaxed text-white/50">
                Qanday sayohat qilishni yoqtirishingizni ayting — biz sizni mahalliy
                gid, kichik guruh va mos sana bilan tanishtiramiz.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/tours"
                  className="flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[12.5px] font-semibold text-ink transition hover:bg-brand-100"
                >
                  Barcha safarlar <ArrowUpRight size={15} />
                </Link>
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {[0, 1, 2].map((index) => (
                      <SmartImage
                        key={index}
                        src="/images/avatar.jpg"
                        alt=""
                        className="h-8 w-8 rounded-full border border-ink"
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-white/50">
                    12 400 sayohatchi
                    <br />
                    bu yil
                  </p>
                </div>
              </div>
            </div>
            <div className="relative min-h-[300px]">
              <SmartImage
                src="/images/marrakech.jpg"
                alt="Marrokeshdagi riad hovlisi"
                className="absolute inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/20 to-transparent lg:bg-gradient-to-r" />
            </div>
          </div>
        </section>
      </div>

    </div>
  );
}

export default function Home() {
  const { items: feed } = useReels();
  return (
    <>
      <MobileHome feed={feed} />
      <DesktopHome feed={feed} />
    </>
  );
}
