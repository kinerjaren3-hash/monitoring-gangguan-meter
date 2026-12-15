import { AlertCircle } from 'lucide-react'
import { formatNumber } from '../data/dashboardData'

export default function AgingUlpChart({
  ulpRows,
  selectedUlp,
  onSelectUlp,
  summary,
}) {
  const sorted = [...ulpRows].sort((a, b) => b.belumTotal - a.belumTotal)
  const maxVal = Math.max(...sorted.map((r) => r.belumTotal), 1)

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] p-4 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Belum diganti per ULP, menurut umur
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Umur = hari sejak tanggal lapor sampai hari ini. Ketuk ULP untuk memfilter.
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 mb-4 sm:mb-5 text-[11px] sm:text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#fca5a5]" />
            ≤ 3 hari
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#ea580c]" />
            4–6 hari
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#991b1b]" />
            ≥ 7 hari
          </span>
        </div>

        {/* Horizontal segmented bars */}
        <div className="space-y-2.5 sm:space-y-3">
          {sorted.map((row) => {
            const isSelected = selectedUlp === row.unitup
            const le3W = (row.belumLe3 / maxVal) * 100
            const midW = (row.belum4to6 / maxVal) * 100
            const ge7W = (row.belumGe7 / maxVal) * 100

            return (
              <button
                key={row.unitup}
                type="button"
                onClick={() =>
                  onSelectUlp(selectedUlp === row.unitup ? 'all' : row.unitup)
                }
                title={`${row.namaUlp}: ≤3 hr (${row.belumLe3}), 4–6 hr (${row.belum4to6}), ≥7 hr (${row.belumGe7})`}
                className={`w-full text-left grid grid-cols-[112px_1fr_36px] sm:grid-cols-[150px_1fr_48px] items-center gap-2.5 sm:gap-3 px-2 py-1.5 -mx-2 rounded-xl transition cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50 ring-1 ring-sky-200'
                    : 'hover:bg-slate-50'
                }`}
              >
                <span className="text-[11px] sm:text-xs font-semibold text-slate-700 truncate">
                  {row.namaUlp}
                </span>

                <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-[2px] p-[1px]">
                  {row.belumLe3 > 0 && (
                    <div
                      className="h-full bg-[#fca5a5] first:rounded-l-full last:rounded-r-full transition-all duration-500"
                      style={{ width: `${Math.max(le3W, 2.5)}%` }}
                    />
                  )}
                  {row.belum4to6 > 0 && (
                    <div
                      className="h-full bg-[#ea580c] first:rounded-l-full last:rounded-r-full transition-all duration-500"
                      style={{ width: `${Math.max(midW, 2.5)}%` }}
                    />
                  )}
                  {row.belumGe7 > 0 && (
                    <div
                      className="h-full bg-[#991b1b] first:rounded-l-full last:rounded-r-full transition-all duration-500"
                      style={{ width: `${Math.max(ge7W, 2.5)}%` }}
                    />
                  )}
                </div>

                <span
                  className={`text-right text-xs font-extrabold tabular-nums ${
                    row.belumTotal === 0
                      ? 'text-emerald-600'
                      : row.belumGe7 > 50
                      ? 'text-rose-700'
                      : 'text-slate-800'
                  }`}
                >
                  {formatNumber(row.belumTotal)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
        <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
        <span>
          <strong className="text-slate-800 tabular-nums">
            {formatNumber(summary.belumTotal)}
          </strong>{' '}
          laporan belum diganti,{' '}
          <strong className="text-rose-700 tabular-nums">
            {formatNumber(summary.belumGe7)}
          </strong>{' '}
          di antaranya sudah ≥ 7 hari.
        </span>
      </div>
    </div>
  )
}
