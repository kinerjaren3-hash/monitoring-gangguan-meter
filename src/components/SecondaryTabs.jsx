import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FileWarning,
  Search,
  Wrench,
} from 'lucide-react'
import { formatNumber, formatPercent } from '../data/dashboardData'
import { getSheetUrl, MON_SHEET } from '../lib/googleSheets'

export function BelumDigantiTab({ ulpRows, overdueRecords, summary }) {
  const [search, setSearch] = useState('')
  const [kelompokFilter, setKelompokFilter] = useState('all')
  const [visibleCount, setVisibleCount] = useState(100)

  const overdueUlps = [...ulpRows]
    .filter((u) => u.belumTotal > 0)
    .sort((a, b) => b.belumGe7 - a.belumGe7 || b.belumTotal - a.belumTotal)

  const kwhOverdueCount = overdueRecords.filter(
    (r) => r.kelompokKategori === 'kwhMeter'
  ).length
  const mcbOverdueCount = overdueRecords.filter(
    (r) => r.kelompokKategori === 'mcbMccb'
  ).length

  const filteredRecords = overdueRecords.filter((r) => {
    if (kelompokFilter === 'kwhMeter' && r.kelompokKategori !== 'kwhMeter') {
      return false
    }
    if (kelompokFilter === 'mcbMccb' && r.kelompokKategori !== 'mcbMccb') {
      return false
    }
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      r.idPel.toLowerCase().includes(q) ||
      r.namaPlg.toLowerCase().includes(q) ||
      r.namaUlp.toLowerCase().includes(q) ||
      r.tindakLanjutRaw.toLowerCase().includes(q) ||
      r.kelompokGangguan.toLowerCase().includes(q)
    )
  })

  const shownRecords = filteredRecords.slice(0, visibleCount)

  return (
    <div className="space-y-5">
      {/* Alert Banner */}
      <div className="bg-gradient-to-r from-rose-600 to-red-700 text-white rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">
              Prioritas Penanganan Meter Belum Diganti
            </h2>
            <p className="text-xs sm:text-sm text-rose-100 mt-0.5">
              Total <strong>{formatNumber(summary.belumTotal)}</strong> meter belum diganti, dengan{' '}
              <strong>{formatNumber(summary.belumGe7)}</strong> kasus sudah melewati 7 hari.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 text-center shrink-0">
          <div className="bg-white/15 backdrop-blur-xs rounded-xl px-2.5 sm:px-4 py-2">
            <div className="text-[10px] sm:text-[11px] text-rose-100">≥ 7 Hari</div>
            <div className="text-lg sm:text-xl font-extrabold tabular-nums">
              {formatNumber(summary.belumGe7)}
            </div>
          </div>
          <div className="bg-white/15 backdrop-blur-xs rounded-xl px-2.5 sm:px-4 py-2">
            <div className="text-[10px] sm:text-[11px] text-rose-100">4–6 Hari</div>
            <div className="text-lg sm:text-xl font-extrabold tabular-nums">
              {formatNumber(summary.belum4to6)}
            </div>
          </div>
          <div className="bg-white/15 backdrop-blur-xs rounded-xl px-2.5 sm:px-4 py-2">
            <div className="text-[10px] sm:text-[11px] text-rose-100">≤ 3 Hari</div>
            <div className="text-lg sm:text-xl font-extrabold tabular-nums">
              {formatNumber(summary.belumLe3)}
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan per ULP */}
      {overdueUlps.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800">Semua Meter Sudah Diganti</h3>
          <p className="text-sm text-slate-500 mt-1">
            Tidak ada tunggakan meter belum diganti pada filter yang dipilih.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {overdueUlps.map((u) => (
              <div
                key={u.unitup}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {u.unitup}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {u.namaUlp}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 tabular-nums">
                    {formatNumber(u.belumTotal)} belum
                  </span>
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-rose-50 rounded-xl p-2">
                    <div className="text-[10px] font-semibold text-rose-700">≥ 7 hr</div>
                    <div className="text-sm sm:text-base font-extrabold text-rose-800 tabular-nums">
                      {formatNumber(u.belumGe7)}
                    </div>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-2">
                    <div className="text-[10px] font-semibold text-orange-700">4–6 hr</div>
                    <div className="text-sm sm:text-base font-extrabold text-orange-800 tabular-nums">
                      {formatNumber(u.belum4to6)}
                    </div>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-2">
                    <div className="text-[10px] font-semibold text-amber-700">≤ 3 hr</div>
                    <div className="text-sm sm:text-base font-extrabold text-amber-800 tabular-nums">
                      {formatNumber(u.belumLe3)}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Tingkat penyelesaian</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {formatPercent(u.sudahDiganti, u.laporan)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Box Rincian Pelanggan Belum Diganti (Internal Scroll agar halaman tidak memanjang) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Rincian Pelanggan Belum Diganti ({formatNumber(filteredRecords.length)})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Scroll di dalam tabel ini untuk melihat seluruh daftar · pisahkan KWH Meter atau MCB/MCCB di bawah.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setVisibleCount(100)
                    }}
                    placeholder="Cari ID Pel, nama, ULP..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>

              {/* Filter cepat: Semua / KWH Meter / MCB / MCCB */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: 'Semua', count: overdueRecords.length },
                  { id: 'kwhMeter', label: 'KWH Meter', count: kwhOverdueCount },
                  { id: 'mcbMccb', label: 'MCB / MCCB', count: mcbOverdueCount },
                ].map((opt) => {
                  const active = kelompokFilter === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setKelompokFilter(opt.id)
                        setVisibleCount(100)
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[#0f2942] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {formatNumber(opt.count)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tampilan Mobile: List kartu yang bisa di-scroll di dalam box */}
            <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
              {shownRecords.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-400">
                  Tidak ada data cocok dengan pencarian.
                </p>
              ) : (
                shownRecords.map((r) => (
                  <div key={r.id} className="p-4 space-y-2 hover:bg-slate-50/70">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {r.namaPlg}
                        </div>
                        <div className="text-xs font-mono text-slate-500">
                          ID: {r.idPel}
                        </div>
                      </div>
                      {r.ageDays === null ? (
                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                          Tgl ?
                        </span>
                      ) : (
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                            r.ageDays >= 7
                              ? 'bg-rose-50 text-rose-700'
                              : r.ageDays >= 4
                              ? 'bg-orange-50 text-orange-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {r.ageDays} hari
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                        {r.namaUlp}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 tabular-nums">
                        {r.tanggalLaporText}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-semibold">
                        {r.tindakLanjutRaw}
                      </span>
                      <span className="text-slate-500">{r.kelompokGangguan}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Tampilan Desktop/Tablet: Tabel internal scroll + Sticky Header */}
            <div className="hidden md:block max-h-[460px] overflow-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_#e2e8f0]">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-6 pr-3">ULP</th>
                    <th className="py-3 px-3">Tgl Lapor</th>
                    <th className="py-3 px-3">Umur</th>
                    <th className="py-3 px-3">ID Pelanggan</th>
                    <th className="py-3 px-3">Nama Pelapor / Plg</th>
                    <th className="py-3 px-3">Kelompok</th>
                    <th className="py-3 pl-3 pr-6">Tindak Lanjut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
                  {shownRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Tidak ada data cocok dengan pencarian.
                      </td>
                    </tr>
                  ) : (
                    shownRecords.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 pl-6 pr-3 font-semibold text-slate-800 whitespace-nowrap">
                          {r.namaUlp}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                          {r.tanggalLaporText}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {r.ageDays === null ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                              Tgl ?
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                                r.ageDays >= 7
                                  ? 'bg-rose-50 text-rose-700'
                                  : r.ageDays >= 4
                                  ? 'bg-orange-50 text-orange-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {r.ageDays} hari
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-700">
                          {r.idPel}
                        </td>
                        <td className="py-2.5 px-3 text-slate-800">{r.namaPlg}</td>
                        <td className="py-2.5 px-3 text-slate-600">{r.kelompokGangguan}</td>
                        <td className="py-2.5 pl-3 pr-6">
                          <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-sky-50 text-sky-700">
                            {r.tindakLanjutRaw}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer info / muat lebih banyak */}
            <div className="px-4 sm:px-6 py-3 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="tabular-nums">
                Menampilkan <strong>{formatNumber(shownRecords.length)}</strong> dari{' '}
                <strong>{formatNumber(filteredRecords.length)}</strong> data
              </span>
              {filteredRecords.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + 100)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition cursor-pointer"
                >
                  Muat 100 baris lagi ({formatNumber(filteredRecords.length - visibleCount)} tersisa)
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function PenyebabTab({ penyebabList, summary }) {
  const maxCause = Math.max(...penyebabList.map((c) => c.jumlah), 1)
  const tindakLanjutItems = [
    { label: 'Pasang Dummy', value: summary.pasangDummy, color: 'bg-blue-600' },
    { label: 'Sambung Langsung', value: summary.sambungLangsung, color: 'bg-orange-500' },
    { label: 'Padam', value: summary.padam, color: 'bg-emerald-500' },
    { label: 'Lainnya', value: summary.lainnya, color: 'bg-amber-400' },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      {/* Kelompok Gangguan */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2 mb-1">
          <Wrench className="w-4 h-4 text-[#0077b6]" />
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            Kelompok Gangguan Meter
          </h2>
        </div>
        <p className="text-xs text-slate-500 mb-5">
          Berdasarkan kolom <code className="bg-slate-100 px-1 rounded">KELOMPOK GANGGUAN*</code> langsung dari sheet ULP.
        </p>

        {penyebabList.length === 0 ? (
          <p className="text-sm text-slate-400">Belum ada data pada periode terpilih.</p>
        ) : (
          <div className="space-y-4">
            {penyebabList.map((item) => (
              <div key={item.penyebab}>
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                  <span className="font-semibold text-slate-700">{item.penyebab}</span>
                  <span className="tabular-nums text-slate-600">
                    <strong className="text-slate-900">{formatNumber(item.jumlah)}</strong>{' '}
                    ({item.persentase}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#005a8d] to-[#00a2e9] transition-all duration-500"
                    style={{ width: `${(item.jumlah / maxCause) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Komposisi Tindak Lanjut */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
          Komposisi Tindak Lanjut
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Proporsi penanganan awal saat gangguan meter dilaporkan.
        </p>

        <div className="space-y-3.5">
          {tindakLanjutItems.map((item) => {
            const pct = summary.laporan > 0 ? (item.value / summary.laporan) * 100 : 0
            return (
              <div
                key={item.label}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                  <span className="font-semibold text-slate-800">{item.label}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatNumber(item.value)}{' '}
                    <span className="text-xs font-medium text-slate-500">
                      ({pct.toFixed(1).replace('.', ',')}%)
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function KualitasDataTab({
  ulpRows,
  sheetStatuses,
  summary,
  supabaseConnected,
  sheetsConnected,
}) {
  const pdlBacklogUlps = [...ulpRows]
    .filter((u) => u.pdlBelum > 0)
    .sort((a, b) => b.pdlBelum - a.pdlBelum)

  const totalInvalidDates = sheetStatuses.reduce((s, x) => s + x.invalidDateCount, 0)

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Status Koneksi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Google Sheets (8 ULP + MON)</span>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                sheetsConnected ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span className="text-base sm:text-lg font-extrabold text-slate-900">
              {sheetsConnected ? 'Tersambung Live' : 'Gagal Terhubung'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Membaca langsung 8 sheet ULP + stok meter dummy dari sheet{' '}
            <a
              href={getSheetUrl(MON_SHEET.gid)}
              target="_blank"
              rel="noreferrer"
              className="text-sky-700 font-semibold underline"
            >
              MON
            </a>
            .
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Database className="w-4 h-4 text-sky-600" />
            <span>Database Supabase</span>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                supabaseConnected ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            <span className="text-base sm:text-lg font-extrabold text-slate-900">
              {supabaseConnected ? 'Tersambung' : 'Cadangan Lokal'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Master 8 ULP tersimpan di tabel <code className="bg-slate-100 px-1 rounded">ulp</code> Supabase.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FileWarning className="w-4 h-4 text-amber-600" />
            <span>Kualitas Tanggal &amp; PDL</span>
          </div>
          <div className="mt-2.5 text-xl sm:text-2xl font-extrabold text-amber-700 tabular-nums">
            {formatNumber(summary.pdlBelum)}{' '}
            <span className="text-xs font-semibold text-slate-500">belum PDL</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Tanggal lapor tak terbaca: <strong>{formatNumber(totalInvalidDates)}</strong> baris.
          </p>
        </div>
      </div>

      {/* Status 8 Sheet ULP */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Status Koneksi per Sheet ULP
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Begitu sheet ULP diisi data di Google Sheets, klik tombol <strong>Muat ulang</strong> untuk langsung menampilkannya di dashboard.
          </p>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {sheetStatuses.map((s) => (
            <div key={s.unitup} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-800 truncate">
                  <span className="text-slate-400 font-medium mr-1.5 tabular-nums">
                    {s.unitup}
                  </span>
                  {s.namaUlp}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {s.sheetName}
                  </code>
                  <span className="font-bold text-slate-700 tabular-nums">
                    {formatNumber(s.rowCount)} baris
                  </span>
                  {!s.ok ? (
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-rose-50 text-rose-700">
                      Error
                    </span>
                  ) : s.rowCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700">
                      Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-amber-50 text-amber-700">
                      Kosong
                    </span>
                  )}
                </div>
              </div>
              <a
                href={getSheetUrl(s.gid)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 text-xs font-semibold text-sky-700"
              >
                <span>Buka</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-6 pr-3">Unitup · ULP</th>
                <th className="py-3 px-3">Nama Sheet</th>
                <th className="py-3 px-3 text-right">Jumlah Baris Terbaca</th>
                <th className="py-3 px-3 text-right">Tgl Tak Terbaca</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-6 text-right">Buka Sheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
              {sheetStatuses.map((s) => (
                <tr key={s.unitup} className="hover:bg-slate-50/80">
                  <td className="py-3 pl-6 pr-3 font-semibold text-slate-800">
                    <span className="text-slate-400 mr-2 tabular-nums">{s.unitup}</span>
                    {s.namaUlp}
                  </td>
                  <td className="py-3 px-3">
                    <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-xs">
                      {s.sheetName}
                    </code>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatNumber(s.rowCount)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-600">
                    {formatNumber(s.invalidDateCount)}
                  </td>
                  <td className="py-3 px-3">
                    {!s.ok ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700">
                        Error: {s.error}
                      </span>
                    ) : s.rowCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                        Aktif &amp; Terisi
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
                        Tersambung (Sheet masih kosong)
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right">
                    <a
                      href={getSheetUrl(s.gid)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
                    >
                      <span>Buka</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backlog PDL per ULP */}
      {pdlBacklogUlps.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-2xs">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
            ULP dengan Tunggakan Pemutakhiran PDL (AP2T)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Diurutkan dari jumlah meter sudah diganti namun belum PDL terbanyak.
          </p>

          <div className="space-y-3">
            {pdlBacklogUlps.map((u) => (
              <div
                key={u.unitup}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60"
              >
                <div>
                  <span className="text-xs font-semibold text-slate-400 mr-2 tabular-nums">
                    {u.unitup}
                  </span>
                  <span className="font-bold text-slate-800">{u.namaUlp}</span>
                </div>
                <div className="sm:text-right">
                  <span className="text-sm font-extrabold text-amber-700 tabular-nums">
                    {formatNumber(u.pdlBelum)} belum PDL
                  </span>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Sudah PDL: {formatNumber(u.pdlSudah)} ({formatPercent(u.pdlSudah, u.sudahDiganti)})
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
