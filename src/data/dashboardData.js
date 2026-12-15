export const BULAN_OPTIONS = [
  { value: 'all', label: 'Semua bulan' },
  { value: '0', label: 'Januari' },
  { value: '1', label: 'Februari' },
  { value: '2', label: 'Maret' },
  { value: '3', label: 'April' },
  { value: '4', label: 'Mei' },
  { value: '5', label: 'Juni' },
  { value: '6', label: 'Juli' },
  { value: '7', label: 'Agustus' },
  { value: '8', label: 'September' },
  { value: '9', label: 'Oktober' },
  { value: '10', label: 'November' },
  { value: '11', label: 'Desember' },
]

export const DEFAULT_ULP_LIST = [
  { unitup: '18110', nama_ulp: 'KOTA TIMUR', stok_dummy: 100 },
  { unitup: '18111', nama_ulp: 'KOTA BARAT', stok_dummy: 64 },
  { unitup: '18120', nama_ulp: 'SIMPANG TIGA', stok_dummy: 104 },
  { unitup: '18130', nama_ulp: 'RUMBAI', stok_dummy: 31 },
  { unitup: '18140', nama_ulp: 'PANAM', stok_dummy: 20 },
  { unitup: '18150', nama_ulp: 'PERAWANG', stok_dummy: 100 },
  { unitup: '18170', nama_ulp: 'SIAK', stok_dummy: 15 },
  { unitup: '18180', nama_ulp: 'PANGKALAN KERINCI', stok_dummy: 15 },
]

export function formatNumber(n) {
  return new Intl.NumberFormat('id-ID').format(Math.round(n || 0))
}

export function formatPercent(num, den) {
  if (!den) return '0,0%'
  return `${((num / den) * 100).toFixed(1).replace('.', ',')}%`
}

export function classifyKelompokGangguan(raw) {
  const s = (raw || '').toUpperCase().trim()
  const hasKwh = s.includes('KWH') || s.includes('METER')
  const hasMcb = s.includes('MCB') || s.includes('MCCB') || s.includes('PEMBATAS')
  if (hasKwh && hasMcb) return 'kwhDanMcb'
  if (hasKwh) return 'kwhMeter'
  if (hasMcb) return 'mcbMccb'
  return 'lainnya'
}

/**
 * Mengagregasi seluruh metrik dashboard langsung dari data real Google Sheets
 * (8 sheet ULP + stok meter dummy dari sheet MON / Supabase).
 */
export function buildDashboardMetrics({
  ulpList,
  monStokMap,
  sheetRecords,
  tahun,
  bulan,
  selectedUlp,
}) {
  const now = new Date()
  const ulps = ulpList.length > 0 ? ulpList : DEFAULT_ULP_LIST

  // Daftar tahun yang tersedia dari data real
  const yearSet = new Set(['2026'])
  sheetRecords.forEach((r) => {
    if (r.tahun && r.tahun >= 2020 && r.tahun <= 2035) {
      yearSet.add(String(r.tahun))
    }
  })
  const availableYears = Array.from(yearSet).sort((a, b) => Number(b) - Number(a))

  // Hitung meter dummy terpasang (semua periode: belum diganti & tindak lanjut = pasangDummy)
  const dummyTerpasangByUlp = {}
  sheetRecords.forEach((r) => {
    if (!r.sudahDiganti && r.tindakLanjut === 'pasangDummy') {
      dummyTerpasangByUlp[r.unitup] = (dummyTerpasangByUlp[r.unitup] || 0) + 1
    }
  })

  // Filter laporan berdasarkan Tahun & Bulan
  const periodRecords = sheetRecords.filter((r) => {
    if (tahun !== 'all') {
      if (r.tahun !== null && String(r.tahun) !== String(tahun)) return false
      if (r.tahun === null && tahun !== '2026') return false
    }
    if (bulan !== 'all') {
      if (r.bulanIdx === null || String(r.bulanIdx) !== String(bulan)) return false
    }
    return true
  })

  // Inisialisasi bucket untuk 8 ULP
  const byUlp = {}
  ulps.forEach((u) => {
    const stok =
      monStokMap && monStokMap[u.unitup] !== undefined
        ? Number(monStokMap[u.unitup])
        : Number(u.stok_dummy ?? 0)
    const dummyTerpasang = dummyTerpasangByUlp[u.unitup] || 0

    byUlp[u.unitup] = {
      unitup: u.unitup,
      namaUlp: u.nama_ulp,
      laporan: 0,
      pasangDummy: 0,
      sambungLangsung: 0,
      padam: 0,
      lainnya: 0,
      sudahDiganti: 0,
      belumLe3: 0,
      belum4to6: 0,
      belumGe7: 0,
      belumInvalidDate: 0,
      belumTotal: 0,
      pdlSudah: 0,
      pdlBelum: 0,
      stokDummy: stok,
      dummyTerpasang,
      sisaDummy: Math.max(0, stok - dummyTerpasang),
      // Pemisahan KWH Meter vs MCB/MCCB
      kwhTotal: 0,
      kwhSudah: 0,
      kwhBelum: 0,
      mcbTotal: 0,
      mcbSudah: 0,
      mcbBelum: 0,
      kwhMcbTotal: 0,
      kwhMcbSudah: 0,
      kwhMcbBelum: 0,
      kelompokLainTotal: 0,
      kelompokLainSudah: 0,
      kelompokLainBelum: 0,
    }
  })

  const kelompokMap = {}
  const overdueRecords = []

  periodRecords.forEach((r) => {
    const bucket = byUlp[r.unitup]
    if (!bucket) return

    const kelompokKategori = classifyKelompokGangguan(r.kelompokGangguan)

    bucket.laporan += 1
    if (r.tindakLanjut === 'pasangDummy') bucket.pasangDummy += 1
    else if (r.tindakLanjut === 'sambungLangsung') bucket.sambungLangsung += 1
    else if (r.tindakLanjut === 'padam') bucket.padam += 1
    else bucket.lainnya += 1

    // Hitung pemisahan KWH Meter vs MCB/MCCB
    if (kelompokKategori === 'kwhMeter') {
      bucket.kwhTotal += 1
      if (r.sudahDiganti) bucket.kwhSudah += 1
      else bucket.kwhBelum += 1
    } else if (kelompokKategori === 'mcbMccb') {
      bucket.mcbTotal += 1
      if (r.sudahDiganti) bucket.mcbSudah += 1
      else bucket.mcbBelum += 1
    } else if (kelompokKategori === 'kwhDanMcb') {
      bucket.kwhMcbTotal += 1
      if (r.sudahDiganti) bucket.kwhMcbSudah += 1
      else bucket.kwhMcbBelum += 1
    } else {
      bucket.kelompokLainTotal += 1
      if (r.sudahDiganti) bucket.kelompokLainSudah += 1
      else bucket.kelompokLainBelum += 1
    }

    const inUlpFilter = selectedUlp === 'all' || r.unitup === selectedUlp

    if (r.sudahDiganti) {
      bucket.sudahDiganti += 1
      if (r.sudahPdl) bucket.pdlSudah += 1
      else bucket.pdlBelum += 1
    } else {
      bucket.belumTotal += 1
      let ageDays = null
      if (r.tanggalLapor) {
        ageDays = Math.max(
          0,
          Math.floor((now.getTime() - r.tanggalLapor.getTime()) / (1000 * 60 * 60 * 24))
        )
        if (ageDays <= 3) bucket.belumLe3 += 1
        else if (ageDays <= 6) bucket.belum4to6 += 1
        else bucket.belumGe7 += 1
      } else {
        bucket.belumInvalidDate += 1
      }

      if (inUlpFilter) {
        overdueRecords.push({
          ...r,
          kelompokKategori,
          ageDays,
        })
      }
    }

    if (inUlpFilter) {
      const causeKey = (r.kelompokGangguan || 'Belum dikategorikan').trim()
      kelompokMap[causeKey] = (kelompokMap[causeKey] || 0) + 1
    }
  })

  const allUlpRows = Object.values(byUlp).map((r) => ({
    ...r,
    sudahPct: r.laporan > 0 ? (r.sudahDiganti / r.laporan) * 100 : 100,
  }))

  const filteredRows =
    selectedUlp === 'all'
      ? allUlpRows
      : allUlpRows.filter((r) => r.unitup === selectedUlp)

  const summary = aggregateSummary(filteredRows)

  // Tren per bulan untuk tahun & ULP terpilih
  const yearSuffix = tahun === 'all' ? '' : ` ${String(tahun).slice(-2)}`
  const monthLabels = [
    `Jan${yearSuffix}`,
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ]

  const monthlyTrend = monthLabels.map((label, monthIdx) => ({
    monthIdx,
    label,
    pasangDummy: 0,
    sambungLangsung: 0,
    padam: 0,
    lainnya: 0,
    total: 0,
    isHighlighted: bulan === 'all' || String(bulan) === String(monthIdx),
  }))

  sheetRecords.forEach((r) => {
    if (tahun !== 'all' && String(r.tahun) !== String(tahun)) return
    if (selectedUlp !== 'all' && r.unitup !== selectedUlp) return
    if (r.bulanIdx === null || r.bulanIdx < 0 || r.bulanIdx > 11) return

    const m = monthlyTrend[r.bulanIdx]
    if (r.tindakLanjut === 'pasangDummy') m.pasangDummy += 1
    else if (r.tindakLanjut === 'sambungLangsung') m.sambungLangsung += 1
    else if (r.tindakLanjut === 'padam') m.padam += 1
    else m.lainnya += 1
    m.total += 1
  })

  // Urutkan kelompok gangguan / penyebab
  const totalKelompok = Object.values(kelompokMap).reduce((a, b) => a + b, 0) || 1
  const penyebabList = Object.entries(kelompokMap)
    .map(([penyebab, jumlah]) => ({
      penyebab,
      jumlah,
      persentase: Number(((jumlah / totalKelompok) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.jumlah - a.jumlah)

  // Urutkan daftar belum diganti dari umur paling lama
  overdueRecords.sort((a, b) => (b.ageDays ?? -1) - (a.ageDays ?? -1))

  return {
    availableYears,
    allUlpRows,
    filteredRows,
    summary,
    monthlyTrend,
    penyebabList,
    overdueRecords,
    totalAllTimeLaporan: sheetRecords.length,
  }
}

function aggregateSummary(rows) {
  return rows.reduce(
    (acc, r) => {
      acc.laporan += r.laporan
      acc.pasangDummy += r.pasangDummy
      acc.sambungLangsung += r.sambungLangsung
      acc.padam += r.padam
      acc.lainnya += r.lainnya
      acc.sudahDiganti += r.sudahDiganti
      acc.belumLe3 += r.belumLe3
      acc.belum4to6 += r.belum4to6
      acc.belumGe7 += r.belumGe7
      acc.belumInvalidDate += r.belumInvalidDate
      acc.belumTotal += r.belumTotal
      acc.pdlSudah += r.pdlSudah
      acc.pdlBelum += r.pdlBelum
      acc.stokDummy += r.stokDummy
      acc.dummyTerpasang += r.dummyTerpasang
      acc.sisaDummy += r.sisaDummy
      acc.kwhTotal += r.kwhTotal
      acc.kwhSudah += r.kwhSudah
      acc.kwhBelum += r.kwhBelum
      acc.mcbTotal += r.mcbTotal
      acc.mcbSudah += r.mcbSudah
      acc.mcbBelum += r.mcbBelum
      acc.kwhMcbTotal += r.kwhMcbTotal
      acc.kwhMcbSudah += r.kwhMcbSudah
      acc.kwhMcbBelum += r.kwhMcbBelum
      acc.kelompokLainTotal += r.kelompokLainTotal
      acc.kelompokLainSudah += r.kelompokLainSudah
      acc.kelompokLainBelum += r.kelompokLainBelum
      return acc
    },
    {
      laporan: 0,
      pasangDummy: 0,
      sambungLangsung: 0,
      padam: 0,
      lainnya: 0,
      sudahDiganti: 0,
      belumLe3: 0,
      belum4to6: 0,
      belumGe7: 0,
      belumInvalidDate: 0,
      belumTotal: 0,
      pdlSudah: 0,
      pdlBelum: 0,
      stokDummy: 0,
      dummyTerpasang: 0,
      sisaDummy: 0,
      kwhTotal: 0,
      kwhSudah: 0,
      kwhBelum: 0,
      mcbTotal: 0,
      mcbSudah: 0,
      mcbBelum: 0,
      kwhMcbTotal: 0,
      kwhMcbSudah: 0,
      kwhMcbBelum: 0,
      kelompokLainTotal: 0,
      kelompokLainSudah: 0,
      kelompokLainBelum: 0,
    }
  )
}
