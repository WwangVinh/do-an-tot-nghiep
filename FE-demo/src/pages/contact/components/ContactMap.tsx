import type { ShowroomListItem } from './ContactInfoSection'

export function ContactMap({ showroom, className }: {
  showroom?: ShowroomListItem | null
  className?: string
}) {
  return (
    <section className={`grid min-h-48 place-content-center gap-2 bg-slate-100 p-6 text-center ${className ?? ''}`}>
      <h2 className="text-xl font-semibold">{showroom?.name ?? 'Showroom mẫu'}</h2>
      <p>{showroom?.fullAddress ?? showroom?.streetAddress ?? 'Chọn showroom để xem địa chỉ.'}</p>
    </section>
  )
}

