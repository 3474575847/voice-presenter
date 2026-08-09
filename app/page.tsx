import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-6 text-white">
      <div className="max-w-xl text-center">
        <p className="mb-2 text-sm uppercase tracking-[0.25em] text-indigo-300/70">
          Voice Presenter
        </p>
        <h1 className="mb-4 text-4xl font-semibold">
          AI Voice-Driven Presentation System
        </h1>
        <p className="text-white/70">
          Open the audience view on a display and the presenter HUD on your
          machine. Speech matching drives automatic slide advancement when
          confidence is high.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/audience"
          className="rounded-xl border border-white/10 bg-white/10 px-6 py-3 text-sm font-medium hover:bg-white/15"
        >
          Open Audience View
        </Link>
        <Link
          href="/presenter"
          className="rounded-xl border border-indigo-400/30 bg-indigo-500/20 px-6 py-3 text-sm font-medium hover:bg-indigo-500/30"
        >
          Open Presenter HUD
        </Link>
      </div>
      <p className="max-w-lg text-center text-xs text-white/40">
        For desktop mode run <code className="text-white/60">npm run electron:dev</code>.
        Capture protection is requested via Electron where supported; it does not
        guarantee invisibility from every screen-sharing application.
      </p>
    </main>
  );
}
