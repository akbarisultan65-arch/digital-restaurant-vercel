import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink, Globe, ImagePlus, Plus, UtensilsCrossed } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';

export function AddRestaurant() {
  const { t, lang } = useLang();
  const { addRestaurant, restaurants } = useStore();

  const [nameDa, setNameDa] = useState('');
  const [namePs, setNamePs] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [sloganDa, setSloganDa] = useState('');
  const [sloganPs, setSloganPs] = useState('');
  const [sloganEn, setSloganEn] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [addressDa, setAddressDa] = useState('');
  const [addressPs, setAddressPs] = useState('');
  const [addressEn, setAddressEn] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ slug: string; name: string } | null>(null);

  function handleLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const nda = nameDa.trim() || nameEn.trim() || namePs.trim();
    const nps = namePs.trim() || nameEn.trim() || nameDa.trim();
    const nen = nameEn.trim() || nameDa.trim() || namePs.trim();
    const sda = sloganDa.trim() || sloganEn.trim() || sloganPs.trim();
    const sps = sloganPs.trim() || sloganEn.trim() || sloganDa.trim();
    const sen = sloganEn.trim() || sloganDa.trim() || sloganPs.trim();
    const ada = addressDa.trim() || addressEn.trim() || addressPs.trim();
    const aps = addressPs.trim() || addressEn.trim() || addressDa.trim();
    const aen = addressEn.trim() || addressDa.trim() || addressPs.trim();

    if (!nda || !slug.trim() || !sda || !phone.trim() || !ada || !ownerEmail.trim() || !ownerPassword) {
      setError(t('add.err.required'));
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
      setError(t('add.err.slugFormat'));
      return;
    }
    if (restaurants.some((r) => r.slug === slug.trim())) {
      setError(t('add.err.slugTaken'));
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(ownerEmail.trim())) {
      setError(t('add.err.email'));
      return;
    }
    if (ownerPassword.length < 6) {
      setError(t('add.err.password'));
      return;
    }

    setSubmitting(true);
    try {
      const cleanSlug = slug.trim();
      await addRestaurant({
        slug: cleanSlug,
        name: { da: nda, ps: nps, en: nen },
        slogan: { da: sda, ps: sps, en: sen },
        logoUrl:
          logoUrl.trim() ||
          'https://images.pexels.com/photos/32965430/pexels-photo-32965430.jpeg?auto=compress&cs=tinysrgb&w=640',
        phone: phone.trim(),
        address: { da: ada, ps: aps, en: aen },
        ownerEmail: ownerEmail.trim(),
        ownerPassword,
      });

      setDone({ slug: cleanSlug, name: nen });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت رستوران');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-32 pb-20">
        <div className="glass-card rounded-3xl p-8 text-center animate-fade-up">
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-400" />
          <h1 className="text-2xl font-extrabold">{t('add.success')}</h1>
          <p className="mt-2 text-sm text-cream-300/80">
            {done.name} — /r/{done.slug}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to={`/r/${done.slug}/admin`} className="btn-primary">
              {t('nav.dashboard')}
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Link to="/" className="btn-secondary">
              {t('nav.restaurants')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pt-28 pb-20 sm:px-6">
      <div className="mb-8 text-center animate-fade-up">
        <span className="chip mx-auto mb-4 border border-amber-400/30 bg-amber-400/10 text-amber-300">
          <Plus className="h-3.5 w-3.5" />
          {t('nav.addRestaurant')}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('add.title')}</h1>
        <p className="mt-2 text-sm text-cream-300/75">{t('add.subtitle')}</p>
      </div>

      <form onSubmit={onSubmit} className="glass-card space-y-6 rounded-3xl p-6 sm:p-8">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 animate-fade-in">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Names in 3 languages */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label">{t('add.name')} (دری)</label>
            <input className="field-input" value={nameDa} onChange={(e) => setNameDa(e.target.value)} placeholder="کابل پالاس" />
          </div>
          <div>
            <label className="field-label">{t('add.name')} (پښتو)</label>
            <input className="field-input" value={namePs} onChange={(e) => setNamePs(e.target.value)} placeholder="کابل پالاس" />
          </div>
          <div>
            <label className="field-label">{t('add.name')} (English)</label>
            <input className="field-input" dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Kabul Palace" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">{t('add.slug')}</label>
            <input
              className="field-input font-mono"
              dir="ltr"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="kabul-palace"
            />
            <p className="mt-1.5 text-[11px] text-cream-300/50">{t('add.slugHint')}</p>
          </div>
          <div>
            <label className="field-label">{t('add.phone')}</label>
            <input className="field-input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+93 700 000 000" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label">{t('add.slogan')} (دری)</label>
            <input className="field-input" value={sloganDa} onChange={(e) => setSloganDa(e.target.value)} />
          </div>
          <div>
            <label className="field-label">{t('add.slogan')} (پښتو)</label>
            <input className="field-input" value={sloganPs} onChange={(e) => setSloganPs(e.target.value)} />
          </div>
          <div>
            <label className="field-label">{t('add.slogan')} (English)</label>
            <input className="field-input" dir="ltr" value={sloganEn} onChange={(e) => setSloganEn(e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label">{t('add.address')} (دری)</label>
            <input className="field-input" value={addressDa} onChange={(e) => setAddressDa(e.target.value)} />
          </div>
          <div>
            <label className="field-label">{t('add.address')} (پښتو)</label>
            <input className="field-input" value={addressPs} onChange={(e) => setAddressPs(e.target.value)} />
          </div>
          <div>
            <label className="field-label">{t('add.address')} (English)</label>
            <input className="field-input" dir="ltr" value={addressEn} onChange={(e) => setAddressEn(e.target.value)} />
          </div>
        </div>

        {/* Logo */}
        <div>
          <label className="field-label">{t('add.logo')}</label>
          <div className="flex flex-wrap items-center gap-4">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="h-16 w-16 rounded-2xl border-2 border-white/15 object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-white/15 text-cream-300/40">
                <ImagePlus className="h-6 w-6" />
              </span>
            )}
            <input
              className="field-input flex-1 min-w-48"
              dir="ltr"
              value={logoUrl.startsWith('data:') ? '' : logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://…"
            />
            <label className="btn-secondary cursor-pointer">
              <ImagePlus className="h-4 w-4" />
              {t('add.logoPreview')}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoFile} />
            </label>
          </div>
        </div>

        {/* Owner account */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">{t('add.ownerEmail')}</label>
            <input className="field-input" dir="ltr" type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="owner@restaurant.af" />
          </div>
          <div>
            <label className="field-label">{t('add.ownerPassword')}</label>
            <input className="field-input" dir="ltr" type="password" value={ownerPassword} onChange={(e) => setOwnerPassword(e.target.value)} />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3 text-base disabled:opacity-60">
          <UtensilsCrossed className="h-5 w-5" />
          {submitting ? '...' : t('add.submit')}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-cream-300/50">
          <Globe className="h-3.5 w-3.5" />
          {t('footer.tagline')} — {lang === 'en' ? 'Instant setup' : 'تنظیم فوری'} — {t('common.active')}
        </p>
      </form>
    </div>
  );
}