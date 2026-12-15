import { CheckCircle2, MousePointerClick } from 'lucide-react'
import { formatNumber, formatPercent } from '../data/dashboardData'

function DashOrNum({ value, className = '' }) {
  if (!value) {
    return <span className="text-slate-300">–</span>
  }
  return <span className={`tabular-nums ${className}`}>{formatNumber(value)}</span>
}

export default function RekapUlpTable({
  ulpRows,
  selectedUlp,
  onSelectUlp,
  summary,
}) {
  const totalSudahPct =
    summary.laporan > 0 ? (summary.sudahDiganti / summary.laporan) * 100 : 100

  function pctBadgeClass(pct, laporan) {
    if (!laporan) return 'bg-slate-100 text-slate-400'
    if (pct >= 99.5) return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
    if (pct >= 95) return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70'
    return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70'
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">Rekap per ULP</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dibaca langsung dari 8 sheet ULP (KOTIM s.d. KERINCI) dan stok meter dummy dari sheet MON kolom C.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-100 self-start sm:self-auto">
          <MousePointerClick className="w-3.5 h-3.5" />
          <span>Ketuk ULP untuk memfilter</span>
        </div>
      </div>

      {/* Tampilan Mobile: Kartu Ringkas per ULP (nyaman di layar HP tanpa scroll samping) */}
      <div className="md:hidden divide-y divide-slate-100">
        {ulpRows.map((row) => {
          const isSelected = selectedUlp === row.unitup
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
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-medium text-slate-400 tabular-nums">
                    {row.unitup}
                  </span>
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {row.namaUlp}
                  </span>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${pctBadgeClass(
                    row.sudahPct,
                    row.laporan
                  )}`}
                >
                  {row.laporan > 0 ? formatPercent(row.sudahDiganti, row.laporan) : 'Kosong'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-slate-50 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-slate-500">Laporan</div>
                  <div className="text-xs font-extrabold text-slate-900 tabular-nums">
                    {formatNumber(row.laporan)}
                  </div>
                </div>
                <div className="bg-emerald-50/70 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-emerald-700">Diganti</div>
                  <div className="text-xs font-extrabold text-emerald-800 tabular-nums">
                    {formatNumber(row.sudahDiganti)}
                  </div>
                </div>
                <div className="bg-rose-50/70 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-rose-700">Belum</div>
                  <div className="text-xs font-extrabold text-rose-800 tabular-nums">
                    {formatNumber(row.belumTotal)}
                  </div>
                </div>
                <div className="bg-teal-50/70 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-teal-700">Stok Dummy</div>
                  <div className="text-xs font-extrabold text-teal-800 tabular-nums">
                    {formatNumber(row.stokDummy)}
                  </div>
                </div>
              </div>

              {row.laporan > 0 && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span className="tabular-nums">
                    Dummy: <strong className="text-slate-700">{formatNumber(row.pasangDummy)}</strong> · Sambung:{' '}
                    <strong className="text-slate-700">{formatNumber(row.sambungLangsung)}</strong>
                  </span>
                  <span className="tabular-nums">
                    Belum PDL: <strong className="text-amber-700">{formatNumber(row.pdlBelum)}</strong>
                  </span>
                </div>
              )}
            </button>
          )
        })}

        {/* Mobile Total UP3 */}
        <div className="p-4 bg-[#0f2942] text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-extrabold">TOTAL UP3 PEKANBARU</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-200 tabular-nums">
              {totalSudahPct.toFixed(1).replace('.', ',')}% diganti
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-white/10 rounded-lg py-1.5 px-1">
              <div className="text-[10px] text-slate-300">Laporan</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.laporan)}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg py-1.5 px-1">
              <div className="text-[10px] text-emerald-200">Diganti</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.sudahDiganti)}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg py-1.5 px-1">
              <div className="text-[10px] text-rose-200">Belum</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.belumTotal)}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg py-1.5 px-1">
              <div className="text-[10px] text-teal-200">Stok</div>
              <div className="text-xs font-extrabold tabular-nums">
                {formatNumber(summary.stokDummy)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tampilan Desktop/Tablet: Tabel Lengkap */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1120px]">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th rowSpan={2} className="py-3 pl-6 pr-3 align-bottom">
                ULP
              </th>
              <th rowSpan={2} className="py-3 px-3 text-right align-bottom">
                Laporan
              </th>
              <th
                colSpan={4}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-sky-700 bg-sky-50/40"
              >
                Tindak Lanjut
              </th>
              <th
                colSpan={2}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-emerald-700 bg-emerald-50/40"
              >
                Sudah Diganti
              </th>
              <th
                colSpan={4}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-rose-700 bg-rose-50/40"
              >
                Belum Diganti
              </th>
              <th
                colSpan={2}
                className="py-2 px-3 text-center border-l border-slate-200/70 text-amber-700 bg-amber-50/40"
              >
                PDL (Sudah Diganti)
              </th>
              <th
                colSpan={3}
                className="py-2 pl-3 pr-6 text-center border-l border-slate-200/70 text-teal-700 bg-teal-50/40"
              >
                Meter Dummy
              </th>
            </tr>
            <tr className="bg-slate-50/60 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Pasang Dummy</th>
              <th className="py-2 px-3 text-right">Sambung Lgsg</th>
              <th className="py-2 px-3 text-right">Padam</th>
              <th className="py-2 px-3 text-right">Lainnya</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Jumlah</th>
              <th className="py-2 px-3 text-center">%</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">≤ 3 hr</th>
              <th className="py-2 px-3 text-right">4–6 hr</th>
              <th className="py-2 px-3 text-right">≥ 7 hr</th>
              <th className="py-2 px-3 text-right">Tgl ?</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Sudah</th>
              <th className="py-2 px-3 text-right">Belum</th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70">Stok</th>
              <th className="py-2 px-3 text-right">Terpasang</th>
              <th className="py-2 pl-3 pr-6 text-right">Sisa</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
            {ulpRows.map((row) => {
              const isSelected = selectedUlp === row.unitup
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
                      {row.laporan > 0 && row.belumTotal === 0 && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-500"
                          title="Semua gangguan sudah diganti"
                        />
                      )}
                      {row.laporan === 0 && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-400">
                          belum ada data
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right font-bold text-slate-900 tabular-nums">
                    <DashOrNum value={row.laporan} className="font-bold text-slate-900" />
                  </td>

                  <td className="py-3 px-3 text-right text-slate-700 border-l border-slate-100">
                    <DashOrNum value={row.pasangDummy} />
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700">
                    <DashOrNum value={row.sambungLangsung} />
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700">
                    <DashOrNum value={row.padam} />
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700">
                    <DashOrNum value={row.lainnya} />
                  </td>

                  <td className="py-3 px-3 text-right font-semibold text-slate-800 border-l border-slate-100 tabular-nums">
                    <DashOrNum value={row.sudahDiganti} className="font-semibold text-slate-800" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${pctBadgeClass(
                        row.sudahPct,
                        row.laporan
                      )}`}
                    >
                      {row.laporan > 0 ? formatPercent(row.sudahDiganti, row.laporan) : '–'}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right text-slate-700 border-l border-slate-100">
                    <DashOrNum value={row.belumLe3} />
                  </td>
                  <td className="py-3 px-3 text-right text-orange-700 font-medium">
                    <DashOrNum value={row.belum4to6} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <DashOrNum
                      value={row.belumGe7}
                      className="font-extrabold text-rose-600"
                    />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <DashOrNum
                      value={row.belumInvalidDate}
                      className="font-medium text-slate-500"
                    />
                  </td>

                  <td className="py-3 px-3 text-right text-slate-700 border-l border-slate-100">
                    <DashOrNum value={row.pdlSudah} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <DashOrNum
                      value={row.pdlBelum}
                      className="font-semibold text-amber-700"
                    />
                  </td>

                  <td className="py-3 px-3 text-right font-semibold text-slate-700 border-l border-slate-100 tabular-nums">
                    {formatNumber(row.stokDummy)}
                  </td>
                  <td className="py-3 px-3 text-right text-teal-700 font-medium">
                    <DashOrNum value={row.dummyTerpasang} />
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right font-semibold text-emerald-700 tabular-nums">
                    {formatNumber(row.sisaDummy)}
                  </td>
                </tr>
              )
            })}
          </tbody>

          {/* Summary Row */}
          <tfoot>
            <tr className="bg-[#0f2942] text-white text-xs sm:text-[13px] font-bold">
              <td className="py-3.5 pl-6 pr-3">UP3 PEKANBARU</td>
              <td className="py-3.5 px-3 text-right tabular-nums">
                {formatNumber(summary.laporan)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 tabular-nums">
                {formatNumber(summary.pasangDummy)}
              </td>
              <td className="py-3.5 px-3 text-right tabular-nums">
                {formatNumber(summary.sambungLangsung)}
              </td>
              <td className="py-3.5 px-3 text-right tabular-nums">
                {formatNumber(summary.padam)}
              </td>
              <td className="py-3.5 px-3 text-right tabular-nums">
                {formatNumber(summary.lainnya)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 tabular-nums">
                {formatNumber(summary.sudahDiganti)}
              </td>
              <td className="py-3.5 px-3 text-center">
                <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-200 tabular-nums">
                  {totalSudahPct.toFixed(1).replace('.', ',')}%
                </span>
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 tabular-nums">
                {formatNumber(summary.belumLe3)}
              </td>
              <td className="py-3.5 px-3 text-right text-orange-300 tabular-nums">
                {formatNumber(summary.belum4to6)}
              </td>
              <td className="py-3.5 px-3 text-right text-rose-300 tabular-nums">
                {formatNumber(summary.belumGe7)}
              </td>
              <td className="py-3.5 px-3 text-right text-slate-300 tabular-nums">
                {formatNumber(summary.belumInvalidDate)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 tabular-nums">
                {formatNumber(summary.pdlSudah)}
              </td>
              <td className="py-3.5 px-3 text-right text-amber-300 tabular-nums">
                {formatNumber(summary.pdlBelum)}
              </td>
              <td className="py-3.5 px-3 text-right border-l border-white/10 tabular-nums">
                {formatNumber(summary.stokDummy)}
              </td>
              <td className="py-3.5 px-3 text-right text-teal-300 tabular-nums">
                {formatNumber(summary.dummyTerpasang)}
              </td>
              <td className="py-3.5 pl-3 pr-6 text-right text-emerald-300 tabular-nums">
                {formatNumber(summary.sisaDummy)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
