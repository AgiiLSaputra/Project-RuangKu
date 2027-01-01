/** 3 state status (RENCANA §4D — fix D7). Sama untuk desktop & mobile.
 *  Tab keputusan hanya muncul setelah keputusan admin: `disetujui` (Diterima) atau `ditolak` (Ditolak).
 *  State "Akun Dinonaktifkan" bukan bagian alur daftar — halaman sendiri `/akun-dinonaktifkan`. */
export type StatusKey = 'verification' | 'disetujui' | 'ditolak'

/** `?tab=` → StatusKey. `review` disamakan dengan `verification`. */
export function normalizeTab(tab: string | null | undefined): StatusKey {
  if (tab === 'disetujui') return 'disetujui'
  if (tab === 'rejected' || tab === 'ditolak') return 'ditolak'
  return 'verification'
}
