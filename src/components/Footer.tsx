import { Heart, UtensilsCrossed } from 'lucide-react';
import { useLang } from '../context/LangContext';

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-20 border-t border-white/10 bg-ember-950/60 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-ember-950 shadow-lg shadow-amber-900/40">
          <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
        </span>
        <p className="text-sm font-bold">{t('brand')}</p>
        <p className="max-w-md text-xs text-cream-300/70">{t('footer.tagline')}</p>
        <p className="text-[11px] text-cream-300/50">
          © {new Date().getFullYear()} — {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
