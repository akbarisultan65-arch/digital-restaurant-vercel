import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, Plus, Search, Sparkles, Star, TrendingUp, UtensilsCrossed, QrCode } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { loc } from '../i18n';
import { getRestaurantTheme } from '../theme';

export function Home() {
  const { t, lang, isRtl } = useLang();
  const { restaurants, menuItems, tables, orders } = useStore();
  const [query, setQuery] = useState('');

  const publicRestaurants = restaurants.filter((r) => r.status === 'active');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return publicRestaurants;
    return publicRestaurants.filter(
      (r) =>
        loc(r.name, lang).toLowerCase().includes(q) ||
        loc(r.slogan, lang).toLowerCase().includes(q) ||
        r.slug.includes(q)
    );
  }, [publicRestaurants, query, lang]);

  const totalOrdersToday = orders.filter((o) => {
    const d = new Date(o.createdAt);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }).length;

  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.pexels.com/photos/14590691/pexels-photo-14590691.jpeg?auto=compress&cs=tinysrgb&w=1600')",
          }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ember-950/60 via-ember-950/85 to-ember-950" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <span className="chip mx-auto mb-6 border border-amber-400/30 bg-amber-400/10 text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t('hero.badge')}
            </span>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-6xl">
              {t('hero.title')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cream-200/85 sm:text-lg">
              {t('hero.subtitle')}
            </p>

            {/* Search */}
            <div className="glass-card mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl p-2 transition-all duration-300 focus-within:border-amber-400/50 focus-within:ring-2 focus-within:ring-amber-400/20">
              <Search className="ms-3 h-5 w-5 shrink-0 text-cream-300/60" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-cream-300/50"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="me-2 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-cream-300/70 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/add-restaurant" className="btn-primary !px-6 !py-3 text-base">
                <Plus className="h-5 w-5" />
                {t('hero.cta')}
              </Link>
              <a href="#restaurants" className="btn-secondary !px-6 !py-3 text-base">
                {t('hero.secondaryCta')}
                <Arrow className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4 animate-fade-up" style={{ animationDelay: '150ms' }}>
            {[
              { icon: UtensilsCrossed, value: publicRestaurants.length, label: t('hero.stats.restaurants') },
              { icon: TrendingUp, value: totalOrdersToday, label: t('hero.stats.orders') },
              { icon: QrCode, value: tables.length, label: t('hero.stats.tables') },
            ].map((s, i) => (
              <div key={i} className="glass-card glass-card-hover rounded-2xl px-4 py-5 text-center">
                <s.icon className="mx-auto mb-2 h-5 w-5 text-amber-400" />
                <p className="text-2xl font-extrabold">{s.value}</p>
                <p className="mt-0.5 text-xs text-cream-300/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Restaurant grid ──────────────────────────────── */}
      <section id="restaurants" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="section-title">{t('home.sectionTitle')}</h2>
            <p className="mt-1 text-sm text-cream-300/70">{t('home.sectionSubtitle')}</p>
          </div>
          <Link to="/add-restaurant" className="btn-secondary !px-4 !py-2 text-xs">
            <Plus className="h-4 w-4" />
            {t('nav.addRestaurant')}
          </Link>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl px-6 py-16 text-center">
            <UtensilsCrossed className="mx-auto mb-4 h-12 w-12 text-cream-300/30" />
            <p className="text-lg font-bold">{t('home.empty')}</p>
            <p className="mt-2 text-sm text-cream-300/70">{t('home.emptyHint')}</p>
            <Link to="/add-restaurant" className="btn-primary mt-6">
              <Plus className="h-4 w-4" />
              {t('nav.addRestaurant')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r, i) => {
              const itemCount = menuItems.filter((m) => m.restaurantId === r.id).length;
              const theme = getRestaurantTheme(r.slug);
              return (
                <Link
                  key={r.id}
                  to={`/r/${r.slug}`}
                  className="glass-card glass-card-hover group relative overflow-hidden rounded-3xl animate-fade-up"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={theme.heroImage}
                      alt={loc(r.name, lang)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ember-950 via-ember-950/30 to-transparent" />
                    <span className="chip absolute top-4 end-4 bg-amber-400 text-ember-950 shadow-lg">
                      <Star className="h-3 w-3 fill-ember-950" />
                      {r.rating}
                    </span>
                  </div>
                  <div className="relative -mt-12 px-5 pb-5">
                    <img
                      src={r.logoUrl}
                      alt=""
                      loading="lazy"
                      className="h-16 w-16 rounded-2xl border-2 border-white/20 object-cover shadow-xl"
                    />
                    <h3 className="mt-3 text-lg font-extrabold">{loc(r.name, lang)}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-cream-300/80">{loc(r.slogan, lang)}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-cream-300/60">
                        <MapPin className="h-3.5 w-3.5" />
                        {loc(r.address, lang)}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-400">
                        {itemCount} {t('common.items')}
                        <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ── How it works ─────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <h2 className="section-title mb-8 text-center">{t('hero.badge')}</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { icon: QrCode, title: '1. QR', desc: t('tables.subtitle') },
            { icon: UtensilsCrossed, title: '2. Menu', desc: t('hero.subtitle') },
            { icon: TrendingUp, title: '3. Live', desc: t('orders.emptyHint') },
          ].map((s, i) => (
            <div key={i} className="glass-card glass-card-hover rounded-3xl p-6 text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream-300/75">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
