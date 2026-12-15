import {
  RefreshCw,
  Zap,
  FileSpreadsheet,
  AlertTriangle,
  BarChart3,
  ShieldCheck,
  LayoutDashboard,
  ExternalLink,
} from 'lucide-react'
import { formatNumber } from '../data/dashboardData'
import { getSheetUrl, MON_SHEET } from '../lib/googleSheets'

export default function Header({
  activeTab,
  setActiveTab,
  belumCount,
  totalAllTimeLaporan,
  ulpCount,
  populatedSheetCount,
  lastUpdated,
  sheetsConnected,
  refreshing,
  onRefresh,
}) {
  const tabs = [
    { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'belum', label: 'Belum Diganti', icon: AlertTriangle, badge: belumCount },
    { id: 'penyebab', label: 'Penyebab', icon: BarChart3 },
    { id: 'kualitas', label: 'Kualitas', fullLabel: 'Kualitas Data', icon: ShieldCheck },
  ]

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
      {/* Accent bar terinspirasi warna PLN */}
      <div className="h-1 w-full bg-gradient-to-r from-[#005a8d] via-[#00a2e9] to-[#ffd200]" />

      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-3 sm:py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Top row on mobile: Brand + Refresh button */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#ffe100] to-[#facc15] flex items-center justify-center shadow-sm ring-1 ring-amber-400/50">
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-[#005a8d] fill-[#e11d48] stroke-[2.2]" />
                </div>
                <span className="absolute -bottom-1 -right-1 text-[8px] sm:text-[9px] font-extrabold tracking-tight bg-[#005a8d] text-white px-1.5 py-0.5 rounded-md shadow-xs">
                  PLN
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2">
                  <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    Monitoring Gangguan Meter
                  </h1>
                  <span className="hidden sm:inline text-slate-300">·</span>
                  <span className="text-xs sm:text-base font-bold text-[#0077b6]">
                    UP3 Pekanbaru
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[11px] sm:text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        sheetsConnected
                          ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.2)]'
                          : 'bg-amber-400 animate-pulse'
                      }`}
                    />
                    {lastUpdated} WIB
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="tabular-nums">
                    {formatNumber(totalAllTimeLaporan)} laporan ({populatedSheetCount}/{ulpCount} ULP)
                  </span>
                  <a
                    href={getSheetUrl(MON_SHEET.gid)}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100 transition"
                  >
                    <FileSpreadsheet className="w-3 h-3" />
                    <span>Google Sheets Live</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Refresh button on mobile (kanan atas) */}
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Muat ulang data"
              className="lg:hidden shrink-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-sky-300 hover:text-[#005a8d] shadow-2xs transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-sky-600' : ''}`} />
              <span className="hidden sm:inline">{refreshing ? 'Memuat...' : 'Muat ulang'}</span>
            </button>
          </div>

          {/* Navigation Tabs + Desktop Refresh */}
          <div className="flex items-center gap-3">
            <nav
              aria-label="Navigasi Dashboard"
              className="w-full lg:w-auto flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl border border-slate-200/70 overflow-x-auto no-scrollbar"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0f2942] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:hidden">{tab.label}</span>
                    <span className="hidden sm:inline">{tab.fullLabel || tab.label}</span>
                    {typeof tab.badge === 'number' && tab.badge > 0 && (
                      <span
                        className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {formatNumber(tab.badge)}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-sky-300 hover:text-[#005a8d] hover:bg-sky-50/40 shadow-2xs transition-all cursor-pointer disabled:opacity-60 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-sky-600' : ''}`} />
              <span>{refreshing ? 'Memuat...' : 'Muat ulang'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
