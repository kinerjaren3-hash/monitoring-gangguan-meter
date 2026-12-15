import {
  FileWarning,
  CheckCircle2,
  ClockAlert,
  FileClock,
  Gauge,
} from 'lucide-react'
import { formatNumber, formatPercent } from '../data/dashboardData'

export default function KpiCards({ summary }) {
  const sudahPct = summary.laporan > 0 ? (summary.sudahDiganti / summary.laporan) * 100 : 100
  const pdlPct = summary.sudahDiganti > 0 ? (summary.pdlSudah / summary.sudahDiganti) * 100 : 100
  const dummyUsagePct = summary.stokDummy > 0 ? (summary.dummyTerpasang / summary.stokDummy) * 100 : 0

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {/* 1. Laporan Gangguan */}
      <div className="group relative bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-blue-600" />
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Laporan Gangguan
          </span>
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <FileWarning className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {formatNumber(summary.laporan)}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Pasang dummy
            </span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {formatNumber(summary.pasangDummy)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              Sambung langsung
            </span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {formatNumber(summary.sambungLangsung)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sudah Diganti */}
      <div className="group relative bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 to-emerald-500" />
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Sudah Diganti
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {formatNumber(summary.sudahDiganti)}
          </span>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full tabular-nums ${
              sudahPct >= 99
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {formatPercent(summary.sudahDiganti, summary.laporan)}
          </span>
        </div>
        {/* Progress bar */}
        <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              sudahPct >= 99 ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
            style={{ width: `${Math.min(100, sudahPct)}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-500 tabular-nums">
            dari {formatNumber(summary.laporan)} laporan
          </span>
          <span
            className={`font-semibold ${
              sudahPct >= 99 ? 'text-emerald-600' : 'text-amber-600'
            }`}
          >
            {sudahPct >= 99 ? 'Optimal' : 'Perlu dikejar'}
          </span>
        </div>
      </div>

      {/* 3. Belum Diganti */}
      <div className="group relative bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-red-700" />
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Belum Diganti
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ClockAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {formatNumber(summary.belumTotal)}
          </span>
          {summary.belumGe7 > 0 ? (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
              Ada yg ≥ 7 hari
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Tuntas
            </span>
          )}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-1.5 text-center">
          <div className="bg-rose-50/70 rounded-lg py-1 px-1">
            <div className="text-[10px] font-semibold text-rose-700">≥ 7 hr</div>
            <div className="text-xs font-extrabold text-rose-800 tabular-nums">
              {formatNumber(summary.belumGe7)}
            </div>
          </div>
          <div className="bg-orange-50/70 rounded-lg py-1 px-1">
            <div className="text-[10px] font-semibold text-orange-700">4–6 hr</div>
            <div className="text-xs font-extrabold text-orange-800 tabular-nums">
              {formatNumber(summary.belum4to6)}
            </div>
          </div>
          <div className="bg-amber-50/70 rounded-lg py-1 px-1">
            <div className="text-[10px] font-semibold text-amber-700">≤ 3 hr</div>
            <div className="text-xs font-extrabold text-amber-800 tabular-nums">
              {formatNumber(summary.belumLe3)}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Sudah Diganti, Belum PDL */}
      <div className="group relative bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 to-amber-500" />
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Sudah Diganti, Belum PDL
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FileClock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {formatNumber(summary.pdlBelum)}
        </div>
        <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all duration-500"
            style={{ width: `${Math.min(100, pdlPct)}%` }}
          />
        </div>
        <div className="mt-2.5 flex flex-col gap-0.5 text-xs">
          <span className="text-slate-600 tabular-nums">
            Sudah PDL <strong className="text-slate-800">{formatNumber(summary.pdlSudah)}</strong> ({formatPercent(summary.pdlSudah, summary.sudahDiganti)})
          </span>
          <span className={`font-semibold ${summary.pdlBelum > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {summary.pdlBelum > 0 ? 'Perlu pemutakhiran AP2T' : 'AP2T mutakhir'}
          </span>
        </div>
      </div>

      {/* 5. Meter Dummy Terpasang */}
      <div className="group relative bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all overflow-hidden sm:col-span-2 lg:col-span-1">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-600" />
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Meter Dummy Terpasang
          </span>
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Gauge className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {formatNumber(summary.dummyTerpasang)}
          </span>
          <span className="text-sm font-semibold text-slate-400 tabular-nums">
            / {formatNumber(summary.stokDummy)} stok
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-teal-500 transition-all duration-500"
            style={{ width: `${Math.min(100, dummyUsagePct)}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-500 tabular-nums">
            Sisa stok <strong className="text-slate-700">{formatNumber(summary.sisaDummy)}</strong>
          </span>
          <span
            className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
              summary.sisaDummy > 50
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {summary.sisaDummy > 50 ? 'Stok aman' : 'Pantau stok'}
          </span>
        </div>
      </div>
    </section>
  )
}
