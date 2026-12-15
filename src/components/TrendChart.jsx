import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { formatNumber } from '../data/dashboardData'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null

  const total = payload.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0)

  return (
    <div className="bg-slate-900/95 text-white rounded-xl shadow-xl border border-slate-700/80 p-3.5 text-xs min-w-[190px]">
      <div className="flex items-center justify-between gap-4 pb-2 mb-2 border-b border-slate-700/80">
        <span className="font-bold text-sm">{label}</span>
        <span className="font-extrabold text-sky-300 tabular-nums">
          {formatNumber(total)} laporan
        </span>
      </div>
      <div className="space-y-1.5">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-slate-300">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-semibold text-white tabular-nums">
              {formatNumber(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function TrendChart({ data, tahun, selectedUlpName, onSelectMonth }) {
  const peak = data.reduce(
    (max, item) => (item.total > max.total ? item : max),
    { label: '-', total: 0 }
  )

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] p-4 sm:p-6 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Tren laporan gangguan per bulan
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tahun {tahun}, {selectedUlpName}, ditumpuk menurut tindak lanjut.
          </p>
        </div>

        {peak.total > 0 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-800 shrink-0 self-start">
            <TrendingUp className="w-3.5 h-3.5 text-sky-600" />
            <span>
              Puncak: <strong>{peak.label}</strong> ({formatNumber(peak.total)})
            </span>
          </div>
        )}
      </div>

      {/* Custom Legend */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 mb-3 sm:mb-4 text-[11px] sm:text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#2563eb]" />
          Pasang dummy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#f97316]" />
          Sambung langsung
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]" />
          Padam
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#eab308]" />
          Lainnya
        </span>
      </div>

      {/* Bar Chart */}
      <div className="h-[230px] sm:h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
            barCategoryGap="24%"
            onClick={(state) => {
              if (state && state.activePayload && state.activePayload[0]) {
                const idx = state.activePayload[0].payload.monthIdx
                onSelectMonth?.(String(idx))
              }
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={(v) => formatNumber(v)}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: 'rgba(14, 165, 233, 0.06)', radius: 8 }}
            />
            <Bar
              dataKey="pasangDummy"
              name="Pasang dummy"
              stackId="a"
              fill="#2563eb"
              radius={[0, 0, 0, 0]}
              className="cursor-pointer"
            />
            <Bar
              dataKey="sambungLangsung"
              name="Sambung langsung"
              stackId="a"
              fill="#f97316"
              className="cursor-pointer"
            />
            <Bar
              dataKey="padam"
              name="Padam"
              stackId="a"
              fill="#10b981"
              className="cursor-pointer"
            />
            <Bar
              dataKey="lainnya"
              name="Lainnya"
              stackId="a"
              fill="#eab308"
              radius={[5, 5, 0, 0]}
              className="cursor-pointer"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
