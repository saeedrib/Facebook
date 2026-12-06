import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { APK_DOWNLOAD_URL } from '../lib/usePWAInstall';

interface DownloadPageProps {
  onOpenWebApp: () => void;
}

export function DownloadPage({ onOpenWebApp }: DownloadPageProps) {
  const [apkPendingNotice, setApkPendingNotice] = useState(false);
  const hasApkUrl = Boolean(APK_DOWNLOAD_URL.trim());

  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!hasApkUrl) {
      e.preventDefault();
      setApkPendingNotice(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0F1419] flex items-center justify-center p-5">
      <main className="w-full max-w-[440px] bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl px-6 py-8 text-center space-y-5">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1877F2] to-[#0B4FC4] text-white font-display font-extrabold text-4xl flex items-center justify-center shadow-lg shadow-[#1877F2]/30">
          A
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            All In One
          </h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Android APK · Kyauta (Free)
          </p>
        </div>

        <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
          Sauke manhajar <strong className="text-slate-900 dark:text-white">All In One</strong> a
          wayarka ta Android domin samun sauƙin amfani da dukkan abubuwan da kake buƙata a wuri guda.
        </p>

        <div className="text-left rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p className="font-bold text-slate-900 dark:text-white">Abin da ke ciki:</p>
          <ul className="space-y-1.5 text-[13.5px]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
              <span>Labarai, Hotuna, Stories da Videos / Reels</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
              <span>Abokai, Shafuka (Pages), Ƙungiyoyi da Saƙonni</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
              <span>Kasuwa, Sana&apos;o&apos;i, Guraben Aiki da Sanarwar Taro</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
              <span>Tsarin Monetize da Stars ga masu wallafa labarai</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3 pt-1">
          <a
            href={hasApkUrl ? APK_DOWNLOAD_URL : '#download'}
            download={hasApkUrl ? 'All In One.apk' : undefined}
            rel="noopener noreferrer"
            onClick={handleDownloadClick}
            className="w-full py-3.5 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.99] text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
          >
            <Download className="w-5 h-5 shrink-0" />
            <span>Download Now</span>
          </a>

          <button
            type="button"
            onClick={onOpenWebApp}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1877F2] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Buɗe All In One (Web App)</span>
          </button>
        </div>

        {apkPendingNotice && (
          <div
            role="status"
            className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 p-3.5 text-left text-xs leading-relaxed text-blue-900 dark:text-blue-200"
          >
            Ba a saka link ɗin file ɗin APK tukuna. Da zaran ka turo link ɗin APK ɗin, maballin{' '}
            <strong>Download Now</strong> zai fara sauke manhajar kai tsaye.
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Tabbatar ka kunna &quot;Install from Unknown Sources&quot; a saitunan wayarka idan an buƙata.
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenWebApp}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Koma Cikin App</span>
        </button>
      </main>
    </div>
  );
}
