@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --gold: #b8962e;
    --gold-light: #d4af5a;
    --gold-pale: #f5edd6;
    --navy: #1a2035;
    --navy-mid: #252d45;
    --navy-light: #2e3a55;
    --sidebar-w: 260px;
    --font-sans: 'DM Sans', system-ui, -apple-system, sans-serif;
    --font-display: 'Playfair Display', Georgia, serif;
  }

  * { @apply border-border; }
  html { scroll-behavior: smooth; }
  body {
    @apply bg-slate-50 text-slate-900;
    font-family: var(--font-sans);
  }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
  ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
}

@layer components {
  .sidebar {
    width: var(--sidebar-w);
    background: var(--navy);
    min-height: 100vh;
    position: fixed;
    left: 0; top: 0; bottom: 0;
    z-index: 40;
    display: flex;
    flex-direction: column;
  }
  .sidebar-logo {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.5rem;
    color: #fff;
    letter-spacing: -0.02em;
  }
  .sidebar-logo span { color: var(--gold-light); }
  .nav-item {
    @apply flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150;
    color: #94a3b8;
  }
  .nav-item:hover { background: var(--navy-light); color: #e2e8f0; }
  .nav-item.active {
    background: var(--navy-light);
    color: #fff;
    border-left: 3px solid var(--gold-light);
    padding-left: calc(0.75rem - 3px);
  }
  .nav-item.active svg { color: var(--gold-light); }
  .main-content { margin-left: var(--sidebar-w); min-height: 100vh; }
  .card { @apply bg-white rounded-xl border border-slate-100 shadow-sm; }
  .card-stat { @apply card p-5; }
  .stat-value { @apply text-2xl font-semibold text-slate-900 leading-none; }
  .stat-label { @apply text-xs text-slate-500 font-medium uppercase tracking-wide; }
  .entity-badge { @apply inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium; }
  .status-badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium; }
  .data-table { @apply w-full text-sm; }
  .data-table thead th { @apply px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100; }
  .data-table tbody tr { @apply border-b border-slate-50 transition-colors hover:bg-slate-50/50; }
  .data-table tbody td { @apply px-4 py-3.5 text-slate-700; }
  .btn-gold {
    @apply inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150;
    background: var(--gold);
    color: #fff;
  }
  .btn-gold:hover {
    background: var(--gold-light);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(184, 150, 46, 0.3);
  }
  .page-header { @apply flex items-center justify-between px-8 py-6 bg-white border-b border-slate-100; }
  .page-title {
    @apply text-xl font-semibold text-slate-900;
    font-family: var(--font-display);
  }
}

@layer utilities {
  .font-display { font-family: var(--font-display); }
  .gold-text { color: var(--gold); }
  .bg-gold-pale { background: var(--gold-pale); }
}
