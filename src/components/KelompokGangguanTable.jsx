import { Cpu, Gauge, Layers } from 'lucide-react'
import { formatNumber, formatPercent } from '../data/dashboardData'

function DashOrNum({ value, className = '' }) {
  if (!value) return <span className="text-slate-300">–</span>
  return <span className={`tabular-nums ${className}`}>{formatNumber(value)}</span>
}

export default function KelompokGangguanTable({
  ulpRows,
  selectedUlp,
  onSelectUlp,
  summary,
}) {
  const otherTotal = summary.kwhMcbTotal + summary.kelompokLainTotal
  const otherBelum = summary.kwhMcbBelum + summary.kelompokLainBelum

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Header + 3 Mini Summary Badges */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            Pemisahan Gangguan: KWH Meter vs MCB / MCCB
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Berdasarkan kolom <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px]">KELOMPOK GANGGUAN*</code> dari masing-masing sheet ULP.
          </p>
        </div>

        {/* Summary pills */}
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200/70">
            <Gauge className="w-4 h-4 text-sky-600 hidden sm:block shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase text-sky-700">KWH Meter</div>
              <div className="text-xs sm:text-sm font-extrabold text-sky-900 tabular-nums">
                {formatNumber(summary.kwhTotal)}{' '}
                <span className="text-[10px] font-semibold text-sky-600">
                  ({formatPercent(summary.kwhTotal, summary.laporan)})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-50 border border-violet-200/70">
            <Cpu className="w-4 h-4 text-violet-600 hidden sm:block shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase text-violet-700">MCB / MCCB</div>
              <div className="text-xs sm:text-sm font-extrabold text-violet-900 tabular-nums">
                {formatNumber(summary.mcbTotal)}{' '}
                <span className="text-[10px] font-semibold text-violet-600">
                  ({formatPercent(summary.mcbTotal, summary.laporan)})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <Layers className="w-4 h-4 text-slate-500 hidden sm:block shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">KWH+MCB / Lain</div>
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 tabular-nums">
                {formatNumber(otherTotal)}{' '}
                <span className="text-[10px] font-semibold text-slate-500">
                  ({formatPercent(otherTotal, summary.laporan)})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-slate-100">
        {ulpRows.map((row) => {
          const isSelected = selectedUlp === row.unitup
          const rowOther = row.kwhMcbTotal + row.kelompokLainTotal
          const kwhPct = row.laporan > 0 ? (row.kwhTotal / row.laporan) * 100 : 0
          const mcbPct = row.laporan > 0 ? (row.mcbTotal / row.laporan) * 100 : 0

          return (
            <button
              key={row.unitup}
              type="button"
              onClick={() =>
                onSelectUlp(selectedUlp === row.unitup ? 'all' : row.unitup)
              }
              className={`w-full text-left p-4 transition cursor-pointer ${
                isSelected ? 'bg-sky-50/90' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <span className="text-xs text-slate-400 mr-1.5 tabular-nums">
                    {row.unitup}
                  </span>
                  <span className="text-sm font-bold text-slate-900">{row.namaUlp}</span>
                </div>
                <span className="text-xs font-extrabold text-slate-700 tabular-nums">
                  {formatNumber(row.laporan)} laporan
                </span>
              </div>

              {/* Proporsi bar */}
              {row.laporan > 0 && (
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex mb-2.5">
                  <div className="h-full bg-sky-500" style={{ width: `${kwhPct}%` }} />
                  <div className="h-full bg-violet-500" style={{ width: `${mcbPct}%` }} />
                  <div
                    className="h-full bg-slate-400"
                    style={{ width: `${Math.max(0, 100 - kwhPct - mcbPct)}%` }}
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-sky-50/70 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] font-semibold text-sky-700">KWH Meter</div>
                  <div className="text-xs font-extrabold text-sky-900 tabular-nums">
                    {formatNumber(row.kwhTotal)}
                  </div>
                  <div className="text-[10px] text-rose-600 tabular-nums">
                    Belum: {formatNumber(row.kwhBelum)}
                  </div>
                </div>
                <div className="bg-violet-50/70 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] font-semibold text-violet-700">MCB / MCCB</div>
                  <div className="text-xs font-extrabold text-violet-900 tabular-nums">
                    {formatNumber(row.mcbTotal)}
                  </div>
                  <div className="text-[10px] text-rose-600 tabular-nums">
                    Belum: {formatNumber(row.mcbBelum)}
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] font-semibold text-slate-600">KWH+MCB/Lain</div>
                  <div className="text-xs font-extrabold text-slate-800 tabular-nums">
                    {formatNumber(rowOther)}
                  </div>
                  <div className="text-[10px] text-slate-500 tabular-nums">
                    Belum: {formatNumber(row.kwhMcbBelum + row.kelompokLainBelum)}
                  </div>
                </div>
              </div>
            </button>
          )
        })}

        {/* Mobile Total */}
        <div className="p-4 bg-[#0f2942] text-white">
          <div className="text-xs font-extrabold uppercase tracking-wider mb-2">
            Total UP3 Pekanbaru
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/10 rounded-lg py-1.5">
              <div className="text-[10px] text-sky-200">KWH Meter</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.kwhTotal)}
              </div>
              <div className="text-[10px] text-rose-300 tabular-nums">
                Belum: {formatNumber(summary.kwhBelum)}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg py-1.5">
              <div className="text-[10px] text-violet-200">MCB / MCCB</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.mcbTotal)}
              </div>
              <div className="text-[10px] text-rose-300 tabular-nums">
                Belum: {formatNumber(summary.mcbBelum)}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg py-1.5">
              <div className="text-[10px] text-slate-300">KWH+MCB/Lain</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(otherTotal)}
              </div>
              <div className="text-[10px] text-rose-300 tabular-nums">
                Belum: {formatNumber(otherBelum)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[960px]">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th rowSpan={2} className="py-3 pl-6 pr-3 align-bottom">
                ULP
              </th>
              <th rowSpan={2} className="py-3 px-3 text-right align-bottom">
                Total Laporan
              </th>
              <th
                colSpan={4}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-sky-700 bg-sky-50/50"
              >
                Gangguan KWH Meter
              </th>
              <th
                colSpan={4}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-violet-700 bg-violet-50/50"
              >
                Gangguan MCB / MCCB
              </th>
              <th
                colSpan={2}
                className="py-2 pl-3 pr-6 text-center border-l border-slate-200/70 text-slate-600 bg-slate-100/60"
              >
                KWH &amp; MCB / Lainnya
              </th>
            </tr>
            <tr className="bg-slate-50/60 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Jumlah</th>
              <th className="py-2 px-3 text-center">Porsi</th>
              <th className="py-2 px-3 text-right">Sudah</th>
              <th className="py-2 px-3 text-right">Belum</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Jumlah</th>
              <th className="py-2 px-3 text-center">Porsi</th>
              <th className="py-2 px-3 text-right">Sudah</th>
              <th className="py-2 px-3 text-right">Belum</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Jumlah</th>
              <th className="py-2 pl-3 pr-6 text-right">Belum</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
            {ulpRows.map((row) => {
              const isSelected = selectedUlp === row.unitup
              const rowOther = row.kwhMcbTotal + row.kelompokLainTotal
              const rowOtherBelum = row.kwhMcbBelum + row.kelompokLainBelum

              return (
                <tr
                  key={row.unitup}
                  onClick={() =>
                    onSelectUlp(selectedUlp === row.unitup ? 'all' : row.unitup)
                  }
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/90 hover:bg-sky-100/70'
                      : 'hover:bg-slate-50/90'
                  }`}
                >
                  <td className="py-3 pl-6 pr-3 font-semibold text-slate-800 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-5 rounded-full ${
                          isSelected ? 'bg-[#0077b6]' : 'bg-transparent'
                        }`}
                      />
                      <span className="text-slate-400 font-medium tabular-nums">
                        {row.unitup}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span>{row.namaUlp}</span>
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    <DashOrNum value={row.laporan} className="font-bold text-slate-900" />
                  </td>

                  {/* KWH Meter */}
                  <td className="py-3 px-3 text-right border-l border-slate-100">
                    <DashOrNum value={row.kwhTotal} className="font-bold text-sky-700" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    {row.laporan > 0 ? (
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 tabular-nums">
                        {formatPercent(row.kwhTotal, row.laporan)}
                      </span>
                    ) : (
                      <span className="text-slate-300">–</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-700">
                    <DashOrNum value={row.kwhSudah} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <DashOrNum value={row.kwhBelum} className="font-bold text-rose-600" />
                  </td>

                  {/* MCB / MCCB */}
                  <td className="py-3 px-3 text-right border-l border-slate-100">
                    <DashOrNum value={row.mcbTotal} className="font-bold text-violet-700" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    {row.laporan > 0 ? (
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-violet-50 text-violet-700 tabular-nums">
                        {formatPercent(row.mcbTotal, row.laporan)}
                      </span>
                    ) : (
                      <span className="text-slate-300">–</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-700">
                    <DashOrNum value={row.mcbSudah} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <DashOrNum value={row.mcbBelum} className="font-bold text-rose-600" />
                  </td>

                  {/* Lainnya */}
                  <td className="py-3 px-3 text-right border-l border-slate-100 text-slate-700">
                    <DashOrNum value={rowOther} />
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right">
                    <DashOrNum value={rowOtherBelum} className="font-semibold text-rose-600" />
                  </td>
                </tr>
              )
            })}
          </tbody>

          <tfoot>
            <tr className="bg-[#0f2942] text-white text-xs sm:text-[13px] font-bold">
              <td className="py-3.5 pl-6 pr-3">UP3 PEKANBARU</td>
              <td className="py-3.5 px-3 text-right tabular-nums">
                {formatNumber(summary.laporan)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 text-sky-300 tabular-nums">
                {formatNumber(summary.kwhTotal)}
              </td>
              <td className="py-3.5 px-3 text-center">
                <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-400/20 text-sky-200 tabular-nums">
                  {formatPercent(summary.kwhTotal, summary.laporan)}
                </span>
              </td>
              <td className="py-3.5 px-3 text-right text-emerald-300 tabular-nums">
                {formatNumber(summary.kwhSudah)}
              </td>
              <td className="py-3.5 px-3 text-right text-rose-300 tabular-nums">
                {formatNumber(summary.kwhBelum)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 text-violet-300 tabular-nums">
                {formatNumber(summary.mcbTotal)}
              </td>
              <td className="py-3.5 px-3 text-center">
                <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-violet-400/20 text-violet-200 tabular-nums">
                  {formatPercent(summary.mcbTotal, summary.laporan)}
                </span>
              </td>
              <td className="py-3.5 px-3 text-right text-emerald-300 tabular-nums">
                {formatNumber(summary.mcbSudah)}
              </td>
              <td className="py-3.5 px-3 text-right text-rose-300 tabular-nums">
                {formatNumber(summary.mcbBelum)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 text-slate-300 tabular-nums">
                {formatNumber(otherTotal)}
              </td>
              <td className="py-3.5 pl-3 pr-6 text-right text-rose-300 tabular-nums">
                {formatNumber(otherBelum)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
