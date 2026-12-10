import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBackToApp: () => void;
}

export function PrivacyPolicyPage({ onBackToApp }: PrivacyPolicyPageProps) {
  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0F1419] py-8 px-4">
      <main className="max-w-3xl mx-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1877F2] text-white font-display font-extrabold text-lg flex items-center justify-center">
              A
            </div>
            <span className="font-display font-extrabold text-xl text-[#1877F2]">
              All In One
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToApp}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to App</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Effective Date: December 2026 · All In One
          </p>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          All In One (&quot;we&quot;, &quot;our&quot;, or &quot;the App&quot;) respects your privacy
          and is committed to protecting your personal information across our web app and Android
          application.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
            <li>
              <strong>Account Information:</strong> Name, username, phone number or email, optional
              profile and cover photos, city, and bio provided during registration or Google Sign-In.
            </li>
            <li>
              <strong>User Content:</strong> Posts, photos, short videos/Reels, stories, comments,
              marketplace listings, job/event opportunities, Pages, Groups, and friend messages.
            </li>
            <li>
              <strong>Payout Preferences:</strong> Optional bank or mobile wallet details provided
              only when creators submit monetization payout requests.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            2. How We Use Your Data
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
            <li>Deliver social feeds, video Reels, friend connections, and real-time messaging.</li>
            <li>Power community Marketplace, Services, Jobs, and Events discovery.</li>
            <li>Verify creator monetization milestones and process approved payouts.</li>
            <li>Protect account security and prevent spam or abuse.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            3. Security &amp; Retention
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            Data is encrypted in transit via HTTPS and stored on Google Firebase infrastructure with
            strict access controls. We never sell personal data to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            4. Your Rights &amp; Contact
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            You can edit your profile or delete your posts and stories inside the app anytime. For
            account deletion or privacy inquiries, email{' '}
            <a
              href="mailto:yahyasaidumodibbo@gmail.com"
              className="text-[#1877F2] font-semibold hover:underline"
            >
              yahyasaidumodibbo@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>All In One · Secure Community Social Platform</span>
        </div>
      </main>
    </div>
  );
}
