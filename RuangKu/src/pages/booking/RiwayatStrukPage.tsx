import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDaftarStruk } from '../../components/domain/booking/useDaftar'
import { cn } from '../../lib/cn'
import { Icon } from '../../components/ui/Icon'
import { rp } from '../../lib/format'
import { hitungStruk, type FilterStruk } from '../../data/struk'

const FILTER: { nilai: FilterStruk; label: string }[] = [
  { nilai: 'semua', label: 'Semua' },
  { nilai: 'aktif', label: 'Aktif' },
  { nilai: 'arsip', label: 'Arsip' },
]

/** Riwayat Struk — varian desktop (mockup `RiwayatStruk.html`). Detail dibuka di `/struk/:kode`. */
export function RiwayatStrukPage() {
  const navigate = useNavigate()
  const daftarStruk = useDaftarStruk()
  const [filter, setFilter] = useState<FilterStruk>('semua')
  const [q, setQ] = useState('')

  const terlihat = useMemo(() => {
    const teks = q.trim().toLowerCase()
    return daftarStruk.filter((s) => {
      const cocokGrup = filter === 'semua' || s.grup === filter
      const kunci = `${s.kode} ${s.nama}`.toLowerCase()
      return cocokGrup && (!teks || kunci.includes(teks))
    })
  }, [daftarStruk, filter, q])

  return (
    <div className="w-full bg-purple-50">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8 px-6 py-8 lg:px-10">
        {/* Hero */}
        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
              Pusat Struk &amp; E-Tiket Reservasi
            </h1>
            <p className="max-w-2xl font-body-md text-body-md text-on-surface-variant">
              Klik salah satu riwayat untuk membuka struk lengkapnya. Akses dan unduh arsip struk resmi pemesanan ruang
              kapan pun. Dokumen lama tetap tersimpan permanen dan valid sebagai bukti transaksi.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 self-start rounded-full border border-slate-300/40 bg-surface-container-lowest p-1.5 shadow-sm md:ml-auto md:self-auto">
            {FILTER.map((f) => (
              <button
                key={f.nilai}
                type="button"
                aria-pressed={filter === f.nilai}
                onClick={() => setFilter(f.nilai)}
                className={cn(
                  'whitespace-nowrap rounded-full px-3.5 py-1.5 font-title-md transition-all',
                  filter === f.nilai
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-purple-50 hover:text-primary',
                )}
              >
                {f.label} ({hitungStruk(f.nilai, daftarStruk)})
              </button>
            ))}
          </div>
        </div>

        {/* Konten: daftar struk (detail dibuka di halaman terpisah) */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-slate-300/40 bg-surface-container-lowest p-4 shadow-sm transition-shadow focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/20">
            <div className="flex flex-1 items-center gap-2">
              <Icon name="search" className="text-[20px] text-slate-500" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari kode booking / nama gedung..."
                aria-label="Cari struk berdasarkan kode booking atau nama gedung"
                className="w-full bg-transparent font-body-sm font-medium text-on-surface placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {terlihat.map((s) => (
              <button
                key={s.kode}
                type="button"
                onClick={() => navigate('/struk/' + s.kode)}
                className="group rounded-lg border border-slate-300/50 bg-surface-container-lowest p-4 text-left shadow-card transition-all hover:border-primary/40 hover:bg-purple-50/40 hover:shadow-card-highlight active:scale-[0.99]"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-label-md text-label-md font-bold tracking-wide text-on-surface">{s.kode}</span>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 font-label-sm text-label-sm font-bold',
                      s.status.badge,
                    )}
                  >
                    {s.status.teks}
                  </span>
                </div>
                <h4 className="font-title-md text-title-md font-semibold text-on-surface">{s.nama}</h4>
                <p className="mt-0.5 font-body-sm text-body-sm text-slate-500">{s.ringkas}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-slate-300/60 pt-2.5">
                  <span
                    className={cn(
                      'font-title-md text-title-md font-semibold',
                      s.aksiMerah ? 'text-slate-500 line-through' : 'text-on-surface',
                    )}
                  >
                    {rp(s.total)}
                  </span>
                  <span
                    className={cn(
                      'flex items-center gap-1 font-body-sm transition-colors',
                      s.aksiMerah ? 'text-slate-500 group-hover:text-error' : 'text-slate-500 group-hover:text-primary',
                    )}
                  >
                    {s.aksi}
                    <Icon name={s.aksiIkon} className="text-[16px]" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {terlihat.length === 0 && (
            <div
              role="status"
              className="flex flex-col items-center gap-3 rounded-lg bg-surface-container-lowest p-8 text-center shadow-card"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-primary">
                <Icon name="search_off" className="text-[28px]" />
              </span>
              <div className="flex max-w-md flex-col gap-1">
                <h3 className="font-headline-sm text-headline-sm text-on-surface">Struk tidak ditemukan</h3>
                <p className="font-body-sm text-body-sm text-slate-500">
                  Coba ubah kata kunci pencarian atau pilih filter lainnya.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-lg border border-slate-300/40 bg-surface-container-low p-4">
            <Icon name="verified_user" className="mt-0.5 text-[20px] text-primary" />
            <p className="font-body-sm leading-relaxed text-body-sm text-on-surface-variant">
              Struk reservasi lama tetap valid secara hukum dan dapat dibuka kembali kapan pun untuk audit pembukuan
              perusahaan Anda.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/pesanan')}
              className="inline-flex items-center gap-2 font-title-md text-body-md text-primary transition-colors hover:text-purple-700"
            >
              <Icon name="receipt_long" className="text-[18px]" />
              <span>Lihat Riwayat Pemesanan</span>
              <Icon name="arrow_forward" className="text-[16px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
