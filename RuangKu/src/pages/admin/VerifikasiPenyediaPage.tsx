import { Link } from 'react-router-dom'
import { NADA_SLA } from '../../data/dashboardAdmin'
import {
  labelLokasi,
  tautanMaps,
  type MitraVerifikasi,
} from '../../data/verifikasiPenyedia'
import { cn } from '../../lib/cn'
import { Icon } from '../../components/ui/Icon'
import {
  ModalDokumen,
  ModalFoto,
  ModalPenolakan,
} from '../../components/domain/admin/VerifikasiModals'
import { useVerifikasiPenyedia } from '../../components/domain/admin/useVerifikasiPenyedia'

const KELAS_TOMBOL =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-title-md text-body-md font-semibold transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60'

/** Warna chip SLA dengan teks yang tetap terbaca di atas latar pastel. */
const SLA_CHIP: Record<MitraVerifikasi['slaNada'], string> = {
  prioritas: 'bg-status-occupied-bg text-amber-700',
  kritis: 'bg-status-full-bg text-red-700',
  aman: 'bg-status-available-bg text-emerald-700',
}

/** Judul seksi bernomor — nomor menjadi penanda urutan pemeriksaan. */
function JudulSeksi({
  nomor,
  judul,
  deskripsi,
}: {
  nomor: string
  judul: string
  deskripsi: string
}) {
  return (
    <div className="flex items-start gap-3 border-b border-purple-100 pb-3">
      <span className="mt-0.5 font-label-md text-label-md font-semibold tabular-nums text-primary">
        {nomor}
      </span>
      <div className="min-w-0">
        <h2 className="font-title-md text-title-md font-semibold text-on-surface">{judul}</h2>
        <p className="mt-0.5 text-body-sm leading-relaxed text-slate-500">{deskripsi}</p>
      </div>
    </div>
  )
}

/** Kartu satu mitra pada antrean kiri. */
function KartuAntrean({
  m,
  aktif,
  onPilih,
}: {
  m: MitraVerifikasi
  aktif: boolean
  onPilih: () => void
}) {
  const sla = NADA_SLA[m.slaNada]
  return (
    <button
      type="button"
      onClick={onPilih}
      aria-current={aktif ? 'true' : undefined}
      className={cn(
        'w-full rounded-2xl border p-space-md text-left transition-colors',
        aktif
          ? 'border-primary/40 bg-purple-50'
          : 'border-purple-100 bg-surface-container-lowest hover:border-purple-300 hover:bg-purple-50/60',
      )}
    >
      <span className="flex flex-col gap-2">
        <span className="flex flex-col gap-1">
          <span className="font-title-md text-title-md font-semibold leading-snug text-on-surface">
            {m.nama}
          </span>
          <span
            className={cn(
              'flex items-center gap-1 text-body-sm font-medium',
              aktif ? 'text-primary' : 'text-slate-500',
            )}
          >
            <Icon name={m.ikonVenue} className="text-[16px]" />
            {m.venue}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-body-sm text-slate-500">
            <Icon name="location_on" className="text-[15px]" />
            {m.lokasi}
          </span>
          <span
            className={cn(
              'ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 font-label-sm text-label-sm font-semibold',
              SLA_CHIP[m.slaNada],
            )}
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', sla.dot)} />
            {m.sla}
          </span>
        </span>
        <span className="flex flex-wrap items-center justify-between gap-2 border-t border-purple-100 pt-2">
          <span className="font-label-md text-label-md text-slate-500">{m.waktu} WIB</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-surface-container-low px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-primary">
            <Icon name={m.ikonBerkas} className="text-[13px]" />
            {m.berkasRingkas}
          </span>
        </span>
      </span>
    </button>
  )
}

/**
 * Halaman verifikasi mitra penyedia (FR-G1).
 * Tata letak master-detail: antrean kiri, panel verifikasi lengkap kanan.
 */
export function VerifikasiPenyediaPage() {
  const verif = useVerifikasiPenyedia()
  const m = verif.terpilih
  /** Panel memuat: saat list masuk ATAU detail pengajuan yang dipilih sedang diambil. */
  const memuatPanel = verif.memuat || (verif.memuatDetail && verif.antrean.length > 0)
  const tidakAdaHasil = verif.ringkas.menunggu > 0 && verif.antrean.length === 0

  const tautanLokasi = m ? tautanMaps(m.maps) : ''
  const waHref =
    m?.wa.nomor && m.wa.nomor !== '—'
      ? `https://wa.me/${m.wa.nomor.replace(/\D/g, '')}`
      : ''
  const adaDokumen = Boolean(m?.dokumen.url)
  const ringkasanDokumen =
    m && adaDokumen
      ? `${m.dokumen.jenis}${m.dokumen.terbit ? `, terbit ${m.dokumen.terbit}` : ''}${
          m.dokumen.berlaku ? `, berlaku hingga ${m.dokumen.berlaku}` : ''
        }.`
      : ''
  const ringkasanEtalase = m
    ? [
        { label: 'Tipe Ruangan', nilai: m.rangkuman.tipe, catatan: '' },
        { label: 'Estimasi Kapasitas', nilai: m.rangkuman.kapasitas, catatan: '' },
        { label: 'Jam Operasional', nilai: m.rangkuman.jam, catatan: '' },
        {
          label: 'Jeda Sterilisasi',
          nilai: m.rangkuman.jeda,
          catatan: m.rangkuman.jeda !== '—' ? 'Otomatis terkunci sistem' : '',
        },
      ]
    : []
  const adaRangkuman = ringkasanEtalase.some(
    (item) => item.nilai !== '—' && item.nilai !== '',
  )

  return (
    <div className="mx-auto w-full max-w-7xl pb-6 pt-4">
      {/* 1. Judul halaman + target SLA */}
      <section className="mb-space-lg flex flex-col gap-space-md lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm text-slate-500">
            <Link to="/admin" className="transition-colors hover:text-primary">
              Beranda
            </Link>
            <Icon name="chevron_right" className="text-[14px] text-outline-variant" />
            <span>Admin</span>
            <Icon name="chevron_right" className="text-[14px] text-outline-variant" />
            <span className="font-medium text-primary">Verifikasi Penyedia</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
              Verifikasi Mitra Penyedia Baru
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-status-occupied-bg px-3 py-1 font-label-md text-label-md font-semibold text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-status-occupied" />
              {verif.ringkas.menunggu} Menunggu Persetujuan
            </span>
          </div>
          <p className="max-w-4xl text-body-md leading-relaxed text-slate-500">
            Tinjau identitas venue, dokumen perizinan, dan titik lokasi sebelum etalase tayang
            di katalog publik.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-2xl border border-purple-100 bg-surface-container-lowest px-4 py-3 shadow-card lg:self-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-primary">
            <Icon name="timer" className="text-[18px]" />
          </span>
          <span className="flex flex-col whitespace-nowrap">
            <span className="text-body-sm text-slate-500">Target verifikasi</span>
            <span className="font-title-md text-title-md font-semibold text-on-surface">
              &lt; 24 jam <span className="font-normal text-slate-500">sejak diajukan</span>
            </span>
          </span>
        </div>
      </section>

      {/* 2. Master-detail: antrean + panel verifikasi */}
      <div className="grid grid-cols-12 items-start gap-gutter-desktop">
        {/* Kolom kiri: antrean kandidat */}
        <div className="col-span-12 flex flex-col gap-space-md lg:col-span-4">
          <div className="flex flex-col gap-space-sm rounded-2xl border border-purple-100 bg-surface-container-lowest p-space-md shadow-card">
            <div className="relative flex items-center">
              <Icon
                name="search"
                className="pointer-events-none absolute left-3.5 text-[18px] text-slate-500"
              />
              <input
                type="search"
                value={verif.cari}
                onChange={(e) => verif.setCari(e.target.value)}
                placeholder="Cari nama mitra atau gedung..."
                aria-label="Cari nama mitra atau gedung"
                className="h-11 w-full rounded-full bg-purple-50 pl-10 pr-3.5 text-body-sm text-on-surface placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => verif.setFilter('semua')}
                  className={cn(
                    'whitespace-nowrap rounded-full px-3 py-1.5 font-label-sm text-label-sm font-semibold transition-colors',
                    verif.filter === 'semua'
                      ? 'bg-primary text-white'
                      : 'bg-purple-50 text-slate-500 hover:bg-purple-100 hover:text-primary',
                  )}
                >
                  Semua ({verif.ringkas.menunggu})
                </button>
                <button
                  type="button"
                  onClick={() => verif.setFilter('prioritas')}
                  className={cn(
                    'whitespace-nowrap rounded-full px-3 py-1.5 font-label-sm text-label-sm font-semibold transition-colors',
                    verif.filter === 'prioritas'
                      ? 'bg-primary text-white'
                      : 'bg-purple-50 text-slate-500 hover:bg-purple-100 hover:text-primary',
                  )}
                >
                  Prioritas ({verif.ringkas.prioritas})
                </button>
              </div>
              <button
                type="button"
                onClick={() => verif.setUrutTerbaru((v) => !v)}
                aria-label={`Urutkan: ${verif.urutTerbaru ? 'Terbaru' : 'Terlama'}`}
                className="ml-auto inline-flex items-center gap-1 whitespace-nowrap font-label-sm text-label-sm text-slate-500 transition-colors hover:text-primary"
              >
                <Icon name="swap_vert" className="text-[15px]" />
                {verif.urutTerbaru ? 'Terbaru' : 'Terlama'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-space-sm">
            {verif.antrean.length === 0 ? (
              verif.memuat ? (
                <div className="flex items-center gap-3 rounded-2xl border border-purple-100 bg-surface-container-lowest p-space-md shadow-card">
                  <Icon name="hourglass_top" className="animate-pulse text-[20px] text-primary" />
                  <span className="text-body-sm text-slate-500">Memuat antrean verifikasi…</span>
                </div>
              ) : verif.galatMuat ? (
                <div className="flex flex-col items-start gap-2 rounded-2xl border border-error/20 bg-surface-container-lowest p-space-md shadow-card">
                  <span className="flex items-center gap-2 font-title-md text-title-md font-semibold text-on-surface">
                    <Icon name="error" className="text-[18px] text-error" />
                    Antrean gagal dimuat
                  </span>
                  <button
                    type="button"
                    onClick={verif.resetDemo}
                    className="text-body-sm font-semibold text-primary hover:underline"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : verif.ringkas.menunggu === 0 &&
                verif.filter === 'semua' &&
                verif.cari === '' ? (
                <div className="rounded-2xl border border-dashed border-purple-200 bg-surface-container-lowest p-space-lg text-center">
                  <Icon name="inbox" className="text-[28px] text-slate-500" />
                  <p className="mt-2 font-title-md text-title-md font-semibold text-on-surface">
                    Antrean verifikasi kosong
                  </p>
                  <p className="mt-1 text-body-sm text-slate-500">
                    Tidak ada pengajuan yang menunggu keputusan saat ini.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-purple-200 bg-surface-container-lowest p-space-lg text-center">
                  <Icon name="search_off" className="text-[28px] text-slate-500" />
                  <p className="mt-2 font-title-md text-title-md font-semibold text-on-surface">
                    Tidak ada mitra yang cocok
                  </p>
                  <p className="mt-1 text-body-sm text-slate-500">
                    Ubah filter atau kata kunci pencarian.
                  </p>
                  {(verif.filter !== 'semua' || verif.cari !== '') && (
                    <button
                      type="button"
                      onClick={() => {
                        verif.setFilter('semua')
                        verif.setCari('')
                      }}
                      className="mt-3 text-body-sm font-semibold text-primary hover:underline"
                    >
                      Tampilkan semua antrean
                    </button>
                  )}
                </div>
              )
            ) : (
              verif.antrean.map((kandidat) => (
                <KartuAntrean
                  key={kandidat.id}
                  m={kandidat}
                  aktif={m?.id === kandidat.id}
                  onPilih={() => verif.pilih(kandidat.id)}
                />
              ))
            )}
          </div>

          {!verif.memuat &&
            !(verif.galatMuat && verif.antrean.length === 0) &&
            (verif.ringkas.menunggu > 0 || verif.antrean.length > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 font-label-sm text-label-sm text-slate-500">
              <span>
                Menampilkan {verif.antrean.length} dari {verif.ringkas.menunggu} permohonan aktif
              </span>
              {(verif.filter !== 'semua' || verif.cari !== '') && verif.antrean.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    verif.setFilter('semua')
                    verif.setCari('')
                  }}
                  className="flex items-center gap-0.5 font-semibold text-primary hover:underline"
                >
                  Lihat Semua Antrean
                  <Icon name="arrow_forward" className="text-[14px]" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Kolom kanan: panel verifikasi detail */}
        <div id="panel-verifikasi" className="col-span-12 flex flex-col gap-space-md lg:col-span-8">
          {verif.hasil && (
            <div
              className={cn(
                'flex items-start gap-space-sm rounded-2xl border p-space-md',
                verif.hasil.nada === 'sukses'
                  ? 'border-status-available/20 bg-status-available-bg'
                  : 'border-error/20 bg-error-container',
              )}
            >
              <Icon
                name={verif.hasil.nada === 'sukses' ? 'check_circle' : 'cancel'}
                className={cn(
                  'mt-0.5 shrink-0 text-[20px]',
                  verif.hasil.nada === 'sukses' ? 'text-emerald-700' : 'text-error',
                )}
              />
              <p className="flex-1 text-body-sm leading-relaxed text-on-surface">
                {verif.hasil.teks}
              </p>
              <button
                type="button"
                aria-label="Tutup ringkasan keputusan"
                onClick={() => verif.setHasil(null)}
                className="shrink-0 rounded-full p-1 text-slate-500 transition-colors hover:bg-white/60 hover:text-on-surface"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
          )}

          {verif.galatMuat && m && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-error/20 bg-error-container p-space-md">
              <Icon name="error" className="text-[18px] text-error" />
              <p className="min-w-0 flex-1 text-body-sm text-on-surface">
                Gagal memuat ulang antrean: {verif.galatMuat}
              </p>
              <button
                type="button"
                onClick={verif.resetDemo}
                className="font-label-sm text-label-sm font-semibold text-error hover:underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {verif.galatMuat && !m ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-error/20 bg-surface-container-lowest p-8 text-center shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-error">
                <Icon name="error" className="text-[24px]" />
              </span>
              <div>
                <p className="font-title-md text-title-md font-semibold text-on-surface">
                  Gagal memuat antrean verifikasi
                </p>
                <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                  {verif.galatMuat}
                </p>
              </div>
              <button
                type="button"
                onClick={verif.resetDemo}
                className={cn(
                  KELAS_TOMBOL,
                  'h-10 bg-error-container px-4 text-error hover:bg-error hover:text-white',
                )}
              >
                <Icon name="refresh" className="text-[18px]" />
                Coba Lagi
              </button>
            </div>
          ) : tidakAdaHasil ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-purple-100 bg-surface-container-lowest p-8 text-center shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-primary">
                <Icon name="filter_alt_off" className="text-[24px]" />
              </span>
              <div>
                <p className="font-title-md text-title-md font-semibold text-on-surface">
                  Tidak ada pengajuan yang cocok
                </p>
                <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                  Antrean lain tetap ada. Hapus filter atau kata kunci untuk melihatnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  verif.setFilter('semua')
                  verif.setCari('')
                }}
                className={cn(
                  KELAS_TOMBOL,
                  'h-10 bg-purple-50 px-4 text-primary hover:bg-purple-100',
                )}
              >
                Tampilkan semua antrean
              </button>
            </div>
          ) : !m ? (
            memuatPanel ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-purple-100 bg-surface-container-lowest p-8 text-center shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-primary">
                  <Icon name="hourglass_top" className="animate-pulse text-[24px]" />
                </span>
                <div>
                  <p className="font-title-md text-title-md font-semibold text-on-surface">
                    Memuat antrean verifikasi…
                  </p>
                  <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                    Mengambil data pengajuan terbaru dari server RuangKu.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-purple-100 bg-surface-container-lowest p-8 text-center shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-status-available-bg text-emerald-700">
                  <Icon name="verified" className="text-[24px]" />
                </span>
                <div>
                  <p className="font-title-md text-title-md font-semibold text-on-surface">
                    Seluruh antrean verifikasi selesai diputus
                  </p>
                  <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                    Semua permohonan mitra sudah disetujui atau ditolak, dan setiap keputusan
                    tercatat permanen di sistem.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={verif.resetDemo}
                  className={cn(
                    KELAS_TOMBOL,
                    'h-10 bg-purple-50 px-4 text-primary hover:bg-purple-100',
                  )}
                >
                  <Icon name="refresh" className="text-[18px]" />
                  Muat Ulang Antrean
                </button>
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-purple-100 bg-surface-container-lowest shadow-card">
              {/* Kepala: identitas mitra + kanal komunikasi */}
              <div className="rounded-t-2xl border-b border-purple-100 bg-surface-container-low p-space-lg">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-headline-md text-headline-md font-semibold text-on-surface">
                        {m.nama}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-status-occupied-bg px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-amber-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-status-occupied" />
                        Menunggu Verifikasi
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-slate-500">
                      <span className="font-label-md text-label-md font-semibold text-primary">
                        ID Mitra: {m.idMitra}
                      </span>
                      <span className="text-outline-variant" aria-hidden>
                        •
                      </span>
                      <span>
                        Diajukan {m.diajukan}{' '}
                        <span className="whitespace-nowrap text-slate-400">({m.usia})</span>
                      </span>
                    </div>
                  </div>
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full border border-status-available/30 bg-surface-container-lowest px-4 text-body-sm font-semibold text-emerald-700 transition-colors hover:bg-status-available-bg"
                    >
                      <Icon name="chat" className="text-[18px]" />
                      Hubungi via WhatsApp
                    </a>
                  ) : (
                    <span className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full border border-purple-100 bg-surface-container-lowest px-4 text-body-sm font-medium text-slate-500">
                      <Icon name="chat" className="text-[18px]" />
                      Nomor WhatsApp belum tersedia
                    </span>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-1 border-t border-purple-100 pt-4 sm:grid-cols-[1fr_1.25fr_1fr] sm:divide-x sm:divide-purple-100">
                  <div className="min-w-0 py-3 sm:py-0 sm:pr-4">
                    <dt className="text-body-sm text-slate-500">Penanggung jawab (PIC)</dt>
                    <dd className="mt-1 font-title-md text-title-md font-semibold text-on-surface">
                      {m.pic.nama}
                    </dd>
                    {m.pic.jabatan && m.pic.jabatan !== '—' && (
                      <dd className="mt-0.5 text-body-sm text-slate-500">{m.pic.jabatan}</dd>
                    )}
                  </div>
                  <div className="min-w-0 border-t border-purple-100 py-3 sm:border-t-0 sm:px-3 sm:py-0 xl:px-4">
                    <dt className="text-body-sm text-slate-500">Email terdaftar</dt>
                    <dd className="mt-1 break-words font-title-md text-body-md font-semibold text-on-surface">
                      {m.email}
                    </dd>
                  </div>
                  <div className="min-w-0 border-t border-purple-100 py-3 sm:border-t-0 sm:py-0 sm:pl-4">
                    <dt className="text-body-sm text-slate-500">WhatsApp operasional</dt>
                    <dd className="mt-1 font-label-md text-label-md font-semibold text-on-surface">
                      {m.wa.tampil}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Isi panel verifikasi */}
              <div className="flex flex-col gap-space-lg p-space-lg">
                {/* Seksi 1: bukti fisik */}
                <section className="flex flex-col gap-space-md">
                  <JudulSeksi
                    nomor="01"
                    judul="Bukti Fisik Bangunan & Gedung"
                    deskripsi="Periksa foto bangunan, tata ruang, dan pencahayaan venue."
                  />
                  {m.foto.length === 0 ? (
                    <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-purple-200 bg-surface-container-low text-body-sm text-slate-500">
                      Belum ada foto pada pengajuan ini
                    </div>
                  ) : (
                    <div
                      className={cn(
                        'grid gap-space-md',
                        m.foto.length > 1 && 'md:grid-cols-3',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          verif.setFotoBesar({
                            src: m.foto[0].src,
                            judul: m.foto[0].judul ?? m.venue,
                          })
                        }
                        className={cn(
                          'group relative h-64 overflow-hidden rounded-2xl bg-surface-container text-left md:h-80',
                          m.foto.length > 1 && 'md:col-span-2',
                        )}
                      >
                        <img
                          src={m.foto[0].src}
                          alt={m.foto[0].judul ?? m.venue}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-inverse-surface/15 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 text-white">
                          <span className="inline-flex w-fit items-center rounded-full bg-inverse-surface/70 px-2.5 py-0.5 font-label-sm text-label-sm font-semibold">
                            {m.foto[0].label}
                          </span>
                          <span className="flex flex-wrap items-end justify-between gap-2">
                            <span className="font-title-md text-title-md font-semibold">
                              {m.foto[0].judul ?? m.venue}
                            </span>
                            {m.foto[0].meta && (
                              <span className="shrink-0 font-label-sm text-label-sm text-white/80">
                                {m.foto[0].meta}
                              </span>
                            )}
                          </span>
                        </span>
                      </button>

                      {m.foto.length > 1 && (
                        <div
                          className={cn(
                            'grid h-full grid-cols-2 gap-space-md md:grid-cols-1',
                            m.foto.length > 2 ? 'md:grid-rows-2' : 'md:grid-rows-1',
                          )}
                        >
                          {m.foto.slice(1).map((foto) => (
                            <button
                              key={foto.label}
                              type="button"
                              onClick={() =>
                                verif.setFotoBesar({ src: foto.src, judul: foto.label })
                              }
                              className="group relative h-32 min-h-0 overflow-hidden rounded-2xl bg-surface-container md:h-full"
                            >
                              <img
                                src={foto.src}
                                alt={foto.label}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-inverse-surface/80 to-transparent p-3 font-label-sm text-label-sm font-semibold text-white">
                                <Icon name="zoom_in" className="text-[14px]" />
                                {foto.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* Seksi 2: lokasi & dokumen */}
                <section className="flex flex-col gap-space-md">
                  <JudulSeksi
                    nomor="02"
                    judul="Lokasi & Dokumen Perizinan"
                    deskripsi="Periksa titik lokasi dan dokumen perizinan pendukung."
                  />
                  <div className="grid gap-space-lg md:grid-cols-2 md:divide-x md:divide-purple-100">
                    {/* Lokasi */}
                    <div className="flex flex-col justify-between gap-4 md:pr-space-lg">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-primary">
                          <Icon name="location_on" className="text-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title-md text-title-md font-semibold text-on-surface">
                            Tautan Google Maps
                          </h3>
                          <p className="mt-1 break-words text-body-sm leading-relaxed text-slate-500">
                            {labelLokasi(m.maps)}
                          </p>
                          {m.maps.koordinat && (
                            <p className="mt-1 font-label-sm text-label-sm text-slate-500">
                              {m.maps.koordinat}
                            </p>
                          )}
                        </div>
                      </div>
                      {tautanLokasi ? (
                        <a
                          href={tautanLokasi}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-purple-100 bg-surface-container-low px-4 text-body-sm font-semibold text-primary transition-colors hover:bg-purple-100"
                        >
                          Buka di Google Maps
                          <Icon name="open_in_new" className="text-[16px]" />
                        </a>
                      ) : (
                        <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-dashed border-purple-200 px-4 text-body-sm text-slate-500">
                          <Icon name="link_off" className="text-[16px]" />
                          Tautan lokasi belum tersedia
                        </span>
                      )}
                    </div>

                    {/* Dokumen */}
                    <div className="flex flex-col justify-between gap-4 border-t border-purple-100 pt-space-lg md:border-t-0 md:pl-space-lg md:pt-0">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-primary">
                          <Icon name="verified_user" className="text-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title-md text-title-md font-semibold text-on-surface">
                            Dokumen Perizinan
                          </h3>
                          {adaDokumen && (
                            <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                              {ringkasanDokumen}
                            </p>
                          )}
                        </div>
                      </div>

                      {adaDokumen ? (
                        <div className="flex items-center gap-3 border-y border-purple-100 py-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-secondary">
                            <Icon name="picture_as_pdf" className="text-[24px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-title-md text-title-md font-semibold text-on-surface">
                              {m.dokumen.nama}
                            </p>
                            <p className="text-body-sm text-slate-500">
                              {m.dokumen.ukuran} {m.dokumen.meta}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 border-y border-purple-100 py-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-container text-slate-500">
                            <Icon name="folder_off" className="text-[24px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-title-md text-title-md font-semibold text-on-surface">
                              Belum ada berkas
                            </p>
                            <p className="text-body-sm text-slate-500">
                              Pemohon belum mengunggah dokumen perizinan.
                            </p>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => verif.setDokBuka(true)}
                        className={cn(
                          'inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-body-sm font-semibold transition-colors',
                          adaDokumen
                            ? 'bg-primary text-white hover:bg-purple-700'
                            : 'border border-purple-100 bg-surface-container-low text-primary hover:bg-purple-100',
                        )}
                      >
                        <Icon name="visibility" className="text-[16px]" />
                        {adaDokumen ? 'Pratinjau Dokumen' : 'Lihat Detail Dokumen'}
                      </button>
                    </div>
                  </div>
                </section>

                {/* Seksi 3: rangkuman etalase */}
                <section className="flex flex-col gap-space-md">
                  <JudulSeksi
                    nomor="03"
                    judul="Rencana Etalase & Operasional"
                    deskripsi="Konfigurasi venue yang akan tayang setelah disetujui."
                  />
                  {adaRangkuman ? (
                    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-purple-100 bg-purple-100 md:grid-cols-4">
                      {ringkasanEtalase.map((item) => (
                        <div key={item.label} className="flex min-w-0 flex-col gap-1 bg-surface-container-lowest p-4">
                          <span className="text-body-sm text-slate-500">{item.label}</span>
                          <span
                            className={cn(
                              'font-title-md text-title-md font-semibold',
                              item.label === 'Estimasi Kapasitas'
                                ? 'text-primary'
                                : 'text-on-surface',
                            )}
                          >
                            {item.nilai}
                          </span>
                          {item.catatan && (
                            <span className="flex items-center gap-1 text-body-sm text-emerald-700">
                              <Icon name="lock_clock" className="text-[15px]" />
                              {item.catatan}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-purple-200 bg-surface-container-low p-4">
                      <Icon name="info" className="mt-0.5 shrink-0 text-[20px] text-primary" />
                      <div>
                        <p className="font-title-md text-title-md font-semibold text-on-surface">
                          Rincian etalase belum diisi
                        </p>
                        <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                          Pemohon belum mengisi tipe ruangan, kapasitas, jam operasional, dan
                          jeda sterilisasi pada pengajuan ini.
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Seksi 4: catatan keputusan mengikat */}
                <section className="flex items-start gap-3 rounded-2xl border border-status-occupied/20 bg-status-occupied-bg/60 p-4">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-amber-700">
                    <Icon name="gavel" className="text-[18px]" />
                  </span>
                  <div>
                    <p className="font-title-md text-title-md font-semibold text-on-surface">
                      Keputusan Bersifat Mengikat
                    </p>
                    <p className="mt-1 text-body-sm leading-relaxed text-slate-500">
                      Persetujuan dan penolakan langsung tersimpan permanen. Tinjau seluruh data
                      sebelum memutuskan.
                    </p>
                  </div>
                </section>
              </div>

              {/* Bar aksi keputusan (sticky) */}
              <div className="sticky bottom-0 z-20 rounded-b-2xl border-t border-purple-100 bg-surface-container-lowest px-space-lg py-space-md shadow-[0_-8px_24px_-18px_rgba(20,19,42,0.35)]">
                <div className="flex flex-col gap-space-md sm:flex-row sm:items-center sm:justify-between">
                  <div className="hidden min-w-0 flex-col xl:flex">
                    <span className="font-title-md text-title-md font-semibold text-on-surface">
                      Keputusan Verifikasi Akun Mitra
                    </span>
                    <span className="text-body-sm text-slate-500">
                      Persetujuan langsung mengaktifkan etalase mitra.
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-sm sm:ml-auto sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={verif.bukaTolak}
                      disabled={Boolean(verif.proses)}
                      className={cn(
                        KELAS_TOMBOL,
                        'h-11 border border-error/20 bg-error-container px-space-lg text-error transition-colors hover:bg-error hover:text-white',
                      )}
                    >
                      <Icon name="cancel" className="text-[20px]" />
                      Tolak Pengajuan
                    </button>
                    <button
                      type="button"
                      onClick={verif.setujui}
                      disabled={Boolean(verif.proses)}
                      className={cn(
                        KELAS_TOMBOL,
                        'h-11 bg-emerald-700 px-space-lg text-white shadow-card transition-colors hover:bg-emerald-800',
                      )}
                    >
                      {verif.proses === 'setuju' ? (
                        <>
                          <Icon name="sync" className="animate-spin text-[20px]" />
                          Memproses...
                        </>
                      ) : (
                        <>
                          <Icon name="check_circle" className="text-[20px]" />
                          Setujui Penyedia
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ModalPenolakan verif={verif} />
      <ModalFoto verif={verif} />
      <ModalDokumen verif={verif} />
    </div>
  )
}
