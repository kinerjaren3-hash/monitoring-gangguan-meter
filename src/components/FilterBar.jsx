import { Calendar, Building2, Filter, RotateCcw } from 'lucide-react'
import { BULAN_OPTIONS } from '../data/dashboardData'

export default function FilterBar({
  tahun,
  setTahun,
  availableYears,
  bulan,
  setBulan,
  selectedUlp,
  setSelectedUlp,
  ulpList,
}) {
  const defaultYear = availableYears[0] || '2026'
  const isFiltered = tahun !== defaultYear || bulan !== 'all' || selectedUlp !== 'all'

  const bulanLabel =
    BULAN_OPTIONS.find((b) => b.value === String(bulan))?.label || 'Semua bulan'
  const selectedUlpObj = ulpList.find((u) => u.unitup === selectedUlp)
  const ulpLabel = selectedUlpObj
    ? `${selectedUlpObj.unitup} · ${selectedUlpObj.nama_ulp}`
    : 'Semua ULP (UP3)'

  function handleReset() {
    setTahun(defaultYear)
    setBulan('all')
    setSelectedUlp('all')
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-3.5 sm:px-5 py-3 sm:py-3.5">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        {/* Dropdowns: grid rapi di HP, flex di desktop */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5 text-[#0077b6]" />
            <span>Filter</span>
          </div>

          {/* Tahun */}
          <label className="flex items-center justify-between sm:justify-start gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:py-1.5 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 transition">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              Tahun
            </span>
            <select
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              {availableYears.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="all">Semua</option>
            </select>
          </label>

          {/* Bulan */}
          <label className="flex items-center justify-between sm:justify-start gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:py-1.5 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 transition">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Bulan
            </span>
            <select
              value={bulan}
              onChange={(e) => setBulan(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              {BULAN_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>

          {/* ULP: full width di HP */}
          <label className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-start gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:py-1.5 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 transition">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 shrink-0">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              ULP
            </span>
            <select
              value={selectedUlp}
              onChange={(e) => setSelectedUlp(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1 truncate max-w-[220px]"
            >
              <option value="all">Semua ULP (UP3)</option>
              {ulpList.map((u) => (
                <option key={u.unitup} value={u.unitup}>
                  {u.unitup} · {u.nama_ulp}
                </option>
              ))}
            </select>
          </label>

          {isFiltered && (
            <button
              type="button"
              onClick={handleReset}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
          )}
        </div>

        {/* Period Info */}
        <p className="text-[11px] sm:text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
          <span>Periode:</span>
          <span className="font-semibold text-slate-700">
            {tahun === 'all' ? 'Semua tahun' : `Tahun ${tahun}`}
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-semibold text-slate-700">{bulanLabel}</span>
          <span className="text-slate-300">·</span>
          <span className="font-semibold text-[#0077b6]">{ulpLabel}</span>
        </p>
      </div>
    </section>
  )
}
