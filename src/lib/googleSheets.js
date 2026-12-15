export const SPREADSHEET_ID = '1xIE0wTQ9AVBvSG9go0KQMnTmaQdwSStiXor8dP5bOMw'
export const MON_SHEET = { name: 'MON', gid: '1596185172' }

export const ULP_SHEETS = [
  { unitup: '18110', namaUlp: 'KOTA TIMUR', sheetName: 'KOTIM', gid: '0' },
  { unitup: '18111', namaUlp: 'KOTA BARAT', sheetName: 'KOBAR', gid: '1889132707' },
  { unitup: '18120', namaUlp: 'SIMPANG TIGA', sheetName: 'SP3', gid: '10167331' },
  { unitup: '18130', namaUlp: 'RUMBAI', sheetName: 'RUMBAI', gid: '2131560707' },
  { unitup: '18140', namaUlp: 'PANAM', sheetName: 'PANAM', gid: '538232964' },
  { unitup: '18150', namaUlp: 'PERAWANG', sheetName: 'PERAWANG', gid: '2126347477' },
  { unitup: '18170', namaUlp: 'SIAK', sheetName: 'SIAK', gid: '7801555' },
  { unitup: '18180', namaUlp: 'PANGKALAN KERINCI', sheetName: 'KERINCI', gid: '264902233' },
]

export function getSheetUrl(gid) {
  return `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit#gid=${gid}`
}

function buildGvizUrl(sheetName, tq) {
  const params = new URLSearchParams({
    tqx: 'out:json',
    sheet: sheetName,
  })
  if (tq) params.set('tq', tq)
  return `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?${params.toString()}`
}

function parseGvizJson(rawText) {
  const start = rawText.indexOf('{')
  const end = rawText.lastIndexOf('}')
  if (start === -1 || end === -1) {
    throw new Error('Format respons Google Sheets tidak valid')
  }
  const parsed = JSON.parse(rawText.slice(start, end + 1))
  if (parsed.status === 'error') {
    const msg = parsed.errors?.[0]?.detailed_message || 'Gagal membaca sheet'
    throw new Error(msg)
  }
  return parsed.table || { cols: [], rows: [] }
}

function cellText(cell) {
  if (!cell) return ''
  if (cell.f !== undefined && cell.f !== null && String(cell.f).trim() !== '') {
    return String(cell.f).trim()
  }
  if (cell.v === undefined || cell.v === null) return ''
  return String(cell.v).trim()
}

const MONTH_MAP = {
  jan: 0, januari: 0, january: 0,
  feb: 1, februari: 1, february: 1,
  mar: 2, maret: 2, march: 2,
  apr: 3, april: 3,
  mei: 4, may: 4,
  jun: 5, juni: 5, june: 5,
  jul: 6, juli: 6, july: 6,
  agu: 7, agt: 7, agustus: 7, aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  okt: 9, oktober: 9, oct: 9, october: 9,
  nov: 10, november: 10,
  des: 11, desember: 11, dec: 11, december: 11,
}

function parseSheetDate(cell) {
  if (!cell) return null

  // 1. Native Google Visualization Date(YYYY,M,D,...)
  if (typeof cell.v === 'string' && cell.v.startsWith('Date(')) {
    const nums = cell.v.slice(5, -1).split(',').map((n) => Number(n.trim()))
    if (nums.length >= 3 && !nums.some(Number.isNaN)) {
      return new Date(nums[0], nums[1], nums[2])
    }
  }

  const raw = cellText(cell)
  if (!raw) return null

  // 2. "01 January 2026" / "15 Des 2026"
  const textMatch = raw.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/)
  if (textMatch) {
    const day = Number(textMatch[1])
    const month = MONTH_MAP[textMatch[2].toLowerCase()]
    const year = Number(textMatch[3])
    if (month !== undefined) return new Date(year, month, day)
  }

  // 3. "01-01-2026, 0:00:00" or "DD/MM/YYYY"
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/)
  if (dmyMatch) {
    const a = Number(dmyMatch[1])
    const b = Number(dmyMatch[2])
    const y = Number(dmyMatch[3])
    // If first part > 12 it's definitely DD-MM-YYYY; default to DD-MM-YYYY for Indonesian sheets
    if (a > 12) return new Date(y, b - 1, a)
    if (b > 12) return new Date(y, a - 1, b)
    return new Date(y, b - 1, a)
  }

  // 4. ISO "YYYY-MM-DD"
  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
  }

  const fallback = new Date(raw)
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

function classifyTindakLanjut(raw) {
  const s = (raw || '').toUpperCase().trim()
  if (s.includes('DUMMY')) return 'pasangDummy'
  if (s.includes('SAMBUNG')) return 'sambungLangsung'
  if (s.includes('PADAM')) return 'padam'
  return 'lainnya'
}

function isSudahDiganti(prosesTindakLanjut) {
  const s = (prosesTindakLanjut || '').toUpperCase().trim()
  return s.includes('SUDAH') || s.includes('SELESAI') || s === 'GANTI'
}

function isSudahPdl(prosesPdl) {
  const s = (prosesPdl || '').toUpperCase().trim()
  if (!s) return false
  if (s.includes('BELUM')) return false
  return s.includes('SUDAH') || s.includes('SELESAI') || s.includes('PDL') || s === 'YA'
}

/**
 * Membaca stok meter dummy (kolom C) untuk 8 ULP dari sheet MON
 */
export async function fetchMonStokDummy() {
  const url = buildGvizUrl(MON_SHEET.name, 'select A,B,C')
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} saat membaca sheet MON`)

  const table = parseGvizJson(await res.text())
  const stokMap = {}

  ;(table.rows || []).forEach((row) => {
    const c = row.c || []
    const unitup = cellText(c[0]).replace(/\.0$/, '')
    const stokRaw = c[2]?.v
    if (/^\d{5}$/.test(unitup) && typeof stokRaw === 'number' && !Number.isNaN(stokRaw)) {
      stokMap[unitup] = Math.round(stokRaw)
    }
  })

  return stokMap
}

/**
 * Membaca satu sheet ULP (KOTIM, KOBAR, SP3, RUMBAI, PANAM, PERAWANG, SIAK, KERINCI)
 */
async function fetchSingleUlpSheet(sheetCfg) {
  // Kolom: A=UNIT*, B=TGL LAPOR*, C=ID PEL*, D=NAMA PLG, H=KELOMPOK GANGGUAN*,
  // I=TINDAK LANJUT *, K=KETERANGAN, N=PROSES PDL *, O=PROSES TINDAKLANJUT *, Z=ALASAN GANTI AP2T
  const tq = 'select A,B,C,D,H,I,K,N,O,Z where B is not null or I is not null'
  const url = buildGvizUrl(sheetCfg.sheetName, tq)

  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const table = parseGvizJson(await res.text())
    const records = []
    let invalidDateCount = 0

    ;(table.rows || []).forEach((row, idx) => {
      const c = row.c || []
      const unitCell = cellText(c[0])
      const tglCell = c[1]
      const tglText = cellText(tglCell)
      const idPel = cellText(c[2])
      const namaPlg = cellText(c[3])
      const kelompokGangguan = cellText(c[4])
      const tindakLanjutRaw = cellText(c[5])
      const keterangan = cellText(c[6])
      const prosesPdlRaw = cellText(c[7])
      const prosesTlRaw = cellText(c[8])
      const alasanGanti = cellText(c[9])

      // Lewati baris header (sering muncul di sheet kosong)
      if (
        unitCell.toUpperCase().startsWith('UNIT') ||
        tglText.toUpperCase().startsWith('TGL LAPOR')
      ) {
        return
      }

      // Lewati baris kosong tanpa data gangguan
      if (!tglText && !idPel && !tindakLanjutRaw && !kelompokGangguan) {
        return
      }

      const parsedDate = parseSheetDate(tglCell)
      const dateInvalid = !parsedDate
      if (dateInvalid) invalidDateCount += 1

      const sudahGanti = isSudahDiganti(prosesTlRaw)

      records.push({
        id: `${sheetCfg.unitup}-${idx}`,
        unitup: sheetCfg.unitup,
        namaUlp: sheetCfg.namaUlp,
        sheetName: sheetCfg.sheetName,
        tanggalLapor: parsedDate,
        tanggalLaporText: parsedDate
          ? `${String(parsedDate.getDate()).padStart(2, '0')}/${String(
              parsedDate.getMonth() + 1
            ).padStart(2, '0')}/${parsedDate.getFullYear()}`
          : tglText || '-',
        tahun: parsedDate ? parsedDate.getFullYear() : null,
        bulanIdx: parsedDate ? parsedDate.getMonth() : null,
        dateInvalid,
        idPel: idPel || '-',
        namaPlg: namaPlg || '-',
        kelompokGangguan: kelompokGangguan || 'Belum dikategorikan',
        tindakLanjut: classifyTindakLanjut(tindakLanjutRaw),
        tindakLanjutRaw: tindakLanjutRaw || 'Lainnya',
        keterangan,
        sudahDiganti: sudahGanti,
        sudahPdl: sudahGanti ? isSudahPdl(prosesPdlRaw) : false,
        alasanGanti: alasanGanti || keterangan || kelompokGangguan || 'Belum dikategorikan',
      })
    })

    return {
      records,
      status: {
        ...sheetCfg,
        rowCount: records.length,
        invalidDateCount,
        ok: true,
        error: '',
      },
    }
  } catch (err) {
    return {
      records: [],
      status: {
        ...sheetCfg,
        rowCount: 0,
        invalidDateCount: 0,
        ok: false,
        error: err.message || 'Gagal membaca sheet',
      },
    }
  }
}

/**
 * Mengambil seluruh data dari sheet MON + 8 sheet ULP secara paralel
 */
export async function fetchAllSpreadsheetData() {
  const [monResult, ...ulpResults] = await Promise.all([
    fetchMonStokDummy().catch(() => ({})),
    ...ULP_SHEETS.map((cfg) => fetchSingleUlpSheet(cfg)),
  ])

  const allRecords = ulpResults.flatMap((r) => r.records)
  const sheetStatuses = ulpResults.map((r) => r.status)

  return {
    monStokMap: monResult,
    records: allRecords,
    sheetStatuses,
  }
}
