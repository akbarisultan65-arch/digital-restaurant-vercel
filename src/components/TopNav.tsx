import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Globe, LayoutDashboard, LogOut, Plus, ShieldCheck, Store, UtensilsCrossed } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { LANGS } from '../i18n';
import type { Lang } from '../types';

function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const current = LANGS.find((l) => l.code === lang);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold text-cream-100 transition-colors hover:border-white/25 hover:bg-white/10"
        aria-label="Language"
      >
        <Globe className="h-4 w-4 text-amber-400" />
        <span>{current?.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-36 overflow-hidden rounded-xl border border-white/10 bg-ember-900/95 shadow-2xl backdrop-blur-xl animate-fade-in">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code as Lang);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 ${
                lang === l.code ? 'text-amber-400' : 'text-cream-100'
              }`}
            >
              <span>{l.label}</span>
              {lang === l.code && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function TopNav() {
  const { t } = useLang();
  const { session, logout, restaurants } = useStore();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const ownerRestaurant =
    session?.role === 'owner' ? restaurants.find((r) => r.id === session.restaurantId) : undefined;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'bg-ember-950/85 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-ember-950 shadow-lg shadow-amber-900/40">
            <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-base font-extrabold tracking-tight sm:text-lg">
            {t('brand')}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/" className="btn-ghost">
            <Store className="h-4 w-4" />
            {t('nav.restaurants')}
          </Link>
          {session?.role === 'super-admin' && (
            <Link to="/super-admin" className="btn-ghost">
              <ShieldCheck className="h-4 w-4" />
              {t('nav.superAdmin')}
            </Link>
          )}
          {session?.role === 'owner' && (
            <Link to={`/r/${ownerRestaurant?.slug ?? ''}/admin`} className="btn-ghost">
              <LayoutDashboard className="h-4 w-4" />
              {t('nav.dashboard')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Link to="/add-restaurant" className="btn-primary hidden !px-4 !py-2 sm:inline-flex">
            <Plus className="h-4 w-4" />
            {t('nav.addRestaurant')}
          </Link>
          {session ? (
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn-secondary !px-3 !py-2"
              title={t('nav.logout')}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.logout')}</span>
            </button>
          ) : (
            <Link to="/login" className="btn-secondary !px-3 !py-2">
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.login')}</span>
            </Link>
          )}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="btn-secondary !px-2.5 !py-2 md:hidden"
            aria-label="Menu"
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-ember-950/95 px-4 py-3 backdrop-blur-xl md:hidden animate-fade-in">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setMenuOpen(false)} className="btn-ghost !py-2.5">
              <Store className="h-4 w-4" /> {t('nav.restaurants')}
            </Link>
            <Link to="/add-restaurant" onClick={() => setMenuOpen(false)} className="btn-ghost !py-2.5">
              <Plus className="h-4 w-4" /> {t('nav.addRestaurant')}
            </Link>
            {session?.role === 'super-admin' && (
              <Link to="/super-admin" onClick={() => setMenuOpen(false)} className="btn-ghost !py-2.5">
                <ShieldCheck className="h-4 w-4" /> {t('nav.superAdmin')}
              </Link>
            )}
            {session?.role === 'owner' && (
              <Link to={`/r/${ownerRestaurant?.slug ?? ''}/admin`} onClick={() => setMenuOpen(false)} className="btn-ghost !py-2.5">
                <LayoutDashboard className="h-4 w-4" /> {t('nav.dashboard')}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
