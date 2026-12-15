import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export default function App() {
  const [ulpList, setUlpList] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    async function fetchUlp() {
      setLoading(true)
      const { data, error } = await supabase
        .from('ulp')
        .select('*')
        .order('unitup', { ascending: true })

      if (error) {
        setErrorMsg(error.message)
      } else {
        setUlpList(data ?? [])
      }
      setLoading(false)
    }

    fetchUlp()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-1">
          Tes Koneksi Supabase · UP3 Pekanbaru
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          Menampilkan data tabel <code className="bg-slate-100 px-1.5 py-0.5 rounded">ulp</code> langsung dari Supabase.
        </p>

        {loading && (
          <p className="text-slate-500">Memuat data dari Supabase...</p>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4 text-sm">
            <strong>Error:</strong> {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && ulpList.length === 0 && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-sm">
            Koneksi berhasil, tapi tabel <code>ulp</code> masih kosong (0 baris). Pastikan SQL di Tahap 3.2 sudah dijalankan di SQL Editor Supabase.
          </div>
        )}

        {ulpList.length > 0 && (
          <ul className="space-y-2">
            {ulpList.map((u) => (
              <li
                key={u.unitup}
                className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between"
              >
                <span className="text-slate-800">
                  <strong className="text-sky-700">{u.unitup}</strong> · {u.nama_ulp}
                </span>
                <span className="text-sm font-medium text-slate-600">
                  Stok Dummy: {u.stok_dummy}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
