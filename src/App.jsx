import { useCallback, useEffect, useMemo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { supabase } from './lib/supabase'
import { fetchAllSpreadsheetData, ULP_SHEETS } from './lib/googleSheets'
import { buildDashboardMetrics, DEFAULT_ULP_LIST } from './data/dashboardData'
import Header from './components/Header'
import FilterBar from './components/FilterBar'
import KpiCards from './components/KpiCards'
import TrendChart from './components/TrendChart'
import AgingUlpChart from './components/AgingUlpChart'
import RekapUlpTable from './components/RekapUlpTable'
import KelompokGangguanTable from './components/KelompokGangguanTable'
import {
  BelumDigantiTab,
  PenyebabTab,
  KualitasDataTab,
} from './components/SecondaryTabs'

function formatNowWib() {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const yyyy = now.getFullYear()
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`
}

const INITIAL_SHEET_STATUSES = ULP_SHEETS.map((s) => ({
  ...s,
  rowCount: 0,
  invalidDateCount: 0,
  ok: true,
  error: '',
}))

export default function App() {
  const [activeTab, setActiveTab] = useState('ringkasan')
  const [tahun, setTahun] = useState('2026')
  const [bulan, setBulan] = useState('all')
  const [selectedUlp, setSelectedUlp] = useState('all')

  const [ulpList, setUlpList] = useState(DEFAULT_ULP_LIST)
  const [monStokMap, setMonStokMap] = useState({})
  const [sheetRecords, setSheetRecords] = useState([])
  const [sheetStatuses, setSheetStatuses] = useState(INITIAL_SHEET_STATUSES)

  const [supabaseConnected, setSupabaseConnected] = useState(false)
  const [sheetsConnected, setSheetsConnected] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [lastUpdated, setLastUpdated] = useState(formatNowWib())

  const loadAllSources = useCallback(async () => {
    const ulpPromise = supabase
      ? supabase
          .from('ulp')
          .select('*')
          .order('unitup', { ascending: true })
          .then((res) => res)
          .catch((err) => ({ data: null, error: err }))
      : Promise.resolve({ data: null, error: new Error('Supabase env belum diset') })

    const [ulpRes, sheetRes] = await Promise.all([
      ulpPromise,
      fetchAllSpreadsheetData()
        .then((data) => ({ data, error: null }))
        .catch((err) => ({ data: null, error: err })),
    ])
    return { ulpRes, sheetRes }
  }, [])

  const applyResults = useCallback(({ ulpRes, sheetRes }) => {
    if (!ulpRes.error && ulpRes.data && ulpRes.data.length > 0) {
      setUlpList(ulpRes.data)
      setSupabaseConnected(true)
    } else {
      setSupabaseConnected(false)
    }

    if (!sheetRes.error && sheetRes.data) {
      setMonStokMap(sheetRes.data.monStokMap || {})
      setSheetRecords(sheetRes.data.records || [])
      setSheetStatuses(sheetRes.data.sheetStatuses || INITIAL_SHEET_STATUSES)
      setSheetsConnected(true)
      setErrorMsg('')
    } else {
      setSheetsConnected(false)
      setErrorMsg(
        sheetRes.error?.message || 'Gagal membaca data dari Google Sheets'
      )
    }

    setLastUpdated(formatNowWib())
    setInitialLoading(false)
  }, [])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const results = await loadAllSources()
      applyResults(results)
    } finally {
      setRefreshing(false)
    }
  }, [loadAllSources, applyResults])

  useEffect(() => {
    let active = true
    loadAllSources().then((results) => {
      if (active) applyResults(results)
    })
    return () => {
      active = false
    }
  }, [loadAllSources, applyResults])

  const metrics = useMemo(
    () =>
      buildDashboardMetrics({
        ulpList,
        monStokMap,
        sheetRecords,
        tahun,
        bulan,
        selectedUlp,
      }),
    [ulpList, monStokMap, sheetRecords, tahun, bulan, selectedUlp]
  )

  const populatedSheetCount = useMemo(
    () => sheetStatuses.filter((s) => s.rowCount > 0).length,
    [sheetStatuses]
  )

  const selectedUlpName = useMemo(() => {
    if (selectedUlp === 'all') return 'semua ULP'
    const found = ulpList.find((u) => u.unitup === selectedUlp)
    return found ? `ULP ${found.nama_ulp}` : selectedUlp
  }, [selectedUlp, ulpList])

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        belumCount={metrics.summary.belumTotal}
        totalAllTimeLaporan={metrics.totalAllTimeLaporan}
        ulpCount={ulpList.length}
        populatedSheetCount={populatedSheetCount}
        lastUpdated={lastUpdated}
        sheetsConnected={sheetsConnected}
        refreshing={refreshing || initialLoading}
        onRefresh={handleRefresh}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {initialLoading && (
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-800 text-xs sm:text-sm flex items-center gap-2.5">
            <Loader2 className="w-4 h-4 animate-spin text-sky-600 shrink-0" />
            <span>
              Sedang mengambil data live dari 8 sheet ULP (KOTIM, KOBAR, SP3, RUMBAI, PANAM, PERAWANG, SIAK, KERINCI) &amp; sheet MON...
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
            <strong>Koneksi Google Sheets:</strong> {errorMsg}
          </div>
        )}

        <FilterBar
          tahun={tahun}
          setTahun={setTahun}
          availableYears={metrics.availableYears}
          bulan={bulan}
          setBulan={setBulan}
          selectedUlp={selectedUlp}
          setSelectedUlp={setSelectedUlp}
          ulpList={ulpList}
        />

        {activeTab === 'ringkasan' && (
          <>
            <KpiCards summary={metrics.summary} />

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <TrendChart
                  data={metrics.monthlyTrend}
                  tahun={tahun === 'all' ? 'semua tahun' : tahun}
                  selectedUlpName={selectedUlpName}
                  onSelectMonth={(m) =>
                    setBulan((prev) => (prev === m ? 'all' : m))
                  }
                />
              </div>
              <div className="lg:col-span-5">
                <AgingUlpChart
                  ulpRows={metrics.allUlpRows}
                  selectedUlp={selectedUlp}
                  onSelectUlp={setSelectedUlp}
                  summary={metrics.summary}
                />
              </div>
            </section>

            <RekapUlpTable
              ulpRows={metrics.allUlpRows}
              selectedUlp={selectedUlp}
              onSelectUlp={setSelectedUlp}
              summary={metrics.summary}
            />

            <KelompokGangguanTable
              ulpRows={metrics.allUlpRows}
              selectedUlp={selectedUlp}
              onSelectUlp={setSelectedUlp}
              summary={metrics.summary}
            />
          </>
        )}

        {activeTab === 'belum' && (
          <BelumDigantiTab
            ulpRows={metrics.filteredRows}
            overdueRecords={metrics.overdueRecords}
            summary={metrics.summary}
          />
        )}

        {activeTab === 'penyebab' && (
          <div className="space-y-5">
            <KelompokGangguanTable
              ulpRows={metrics.allUlpRows}
              selectedUlp={selectedUlp}
              onSelectUlp={setSelectedUlp}
              summary={metrics.summary}
            />
            <PenyebabTab
              penyebabList={metrics.penyebabList}
              summary={metrics.summary}
            />
          </div>
        )}

        {activeTab === 'kualitas' && (
          <KualitasDataTab
            ulpRows={metrics.allUlpRows}
            sheetStatuses={sheetStatuses}
            summary={metrics.summary}
            supabaseConnected={supabaseConnected}
            sheetsConnected={sheetsConnected}
          />
        )}
      </main>

      <footer className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span>
          Sumber: sheet KOTIM, KOBAR, SP3, RUMBAI, PANAM, PERAWANG, SIAK, KERINCI (dibaca langsung, bukan dari UP3 PKU). Stok meter dummy dari sheet MON kolom C.
        </span>
        <span>
          Dashboard ini hanya membaca, tidak mengubah spreadsheet.
        </span>
      </footer>
    </div>
  )
}
