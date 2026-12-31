import { useEffect, useMemo, useState } from 'react';
import { Plus, Printer, QrCode, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useLang } from '../context/LangContext';
import { loc } from '../i18n';
import type { Restaurant, Table } from '../types';

interface Props {
  restaurant: Restaurant;
  tables: Table[];
  onAdd: (seats: number) => void;
}

export function QRPanel({ restaurant, tables, onAdd }: Props) {
  const { t, lang } = useLang();

  const baseUrl = useMemo(() => window.location.origin, []);

  const tableUrl = (n: number) => `${baseUrl}/r/${restaurant.slug}?table=${n}`;

  async function downloadQR(table: Table) {
    const dataUrl = await QRCode.toDataURL(tableUrl(table.number), {
      width: 512,
      margin: 2,
      color: { dark: '#1c1210', light: '#ffffff' },
    });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `qr-${restaurant.slug}-table-${table.number}.png`;
    a.click();
  }

  async function printQR(table: Table) {
    const dataUrl = await QRCode.toDataURL(tableUrl(table.number), {
      width: 512,
      margin: 2,
      color: { dark: '#1c1210', light: '#ffffff' },
    });
    const w = window.open('', '_blank', 'width=600,height=800');
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>${restaurant.slug} — Table ${table.number}</title>
          <style>
            body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; text-align: center; }
            img { width: 320px; height: 320px; }
            h1 { font-size: 24px; margin: 0 0 4px; }
            p { color: #555; margin: 2px 0; }
          </style>
        </head>
        <body>
          <h1>${restaurant.name.da || restaurant.name.en}</h1>
          <p>${restaurant.name.en}</p>
          <img src="${dataUrl}" alt="QR" />
          <p><strong>Table ${table.number}</strong></p>
          <p>Scan to view menu & order</p>
        </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">{t('tables.title')}</h2>
          <p className="mt-1 text-sm text-cream-300/70">{t('tables.subtitle')}</p>
        </div>
        <button
          onClick={() => onAdd(4)}
          className="btn-primary"
          title={`${t('tables.nextNumber')}: ${tables.reduce((m, tb) => Math.max(m, tb.number), 0) + 1}`}
        >
          <Plus className="h-4 w-4" />
          {t('tables.add')}
        </button>
      </div>

      {tables.length === 0 ? (
        <div className="glass-card rounded-3xl px-6 py-14 text-center">
          <QrCode className="mx-auto mb-3 h-10 w-10 text-cream-300/30" />
          <p className="text-cream-300/70">{t('tables.empty')}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tables.map((table) => (
            <div key={table.id} className="glass-card glass-card-hover rounded-3xl p-5 text-center">
              <span className="chip mx-auto mb-3 bg-amber-400/15 text-amber-300">
                {t('tables.table')} {table.number}
              </span>
              <QRMini value={tableUrl(table.number)} />
              <p className="mt-3 truncate text-[11px] text-cream-300/60" dir="ltr">
                /r/{restaurant.slug}?table={table.number}
              </p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => downloadQR(table)} className="btn-secondary flex-1 !px-2 !py-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  {t('tables.download')}
                </button>
                <button onClick={() => printQR(table)} className="btn-secondary flex-1 !px-2 !py-1.5 text-xs">
                  <Printer className="h-3.5 w-3.5" />
                  {t('tables.print')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function QRMini({ value }: { value: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { width: 240, margin: 1, color: { dark: '#1c1210', light: '#fffdf9' } }).then((d) => {
      if (alive) setSrc(d);
    });
    return () => {
      alive = false;
    };
  }, [value]);
  if (!src) return <div className="mx-auto h-36 w-36 animate-pulse rounded-xl bg-white/10" />;
  return <img src={src} alt="QR" className="mx-auto h-36 w-36 rounded-xl bg-[#fffdf9] p-2" />;
}
