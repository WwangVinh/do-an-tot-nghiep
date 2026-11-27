import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { careGroups, getCareCustomers, getCareSettings, saveCareSettings, recordCareCall } from '../../../../src/demo/data'

const day = 86_400_000
const date = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export function CustomerCareReminder() {
  const { pathname } = useLocation()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  const settings = getCareSettings()
  const count = getCareCustomers().filter(customer => customer.anchor + settings[customer.group] * day <= now).length
  if (!count || pathname === '/customer-care') return null
  return <Link to="/customer-care" className="mb-4 block rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900">
    {count} khách đến hạn gọi CSKH · Xem danh sách
  </Link>
}

export function CustomerCarePage() {
  const [group, setGroup] = useState<keyof typeof careGroups>('buyers')
  const [settings, setSettings] = useState(getCareSettings)
  const [now, setNow] = useState(Date.now)
  const [dueOnly, setDueOnly] = useState(false)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  const customers = getCareCustomers().map(customer => ({
    ...customer,
    due: customer.anchor + settings[customer.group] * day,
  })).sort((a,b) => a.due - b.due)
  const rows = customers.filter(customer => customer.group === group && (!dueOnly || customer.due <= now))

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 md:p-6">
      <header>
        <h1 className="text-2xl font-semibold">Chăm sóc khách hàng</h1>
        <p role="status" className="text-sm text-slate-500">{customers.filter(customer => customer.due <= now).length} khách đến hạn gọi</p>
      </header>
      <nav aria-label="Nhóm khách hàng" className="flex flex-wrap gap-2">
        {Object.entries(careGroups).map(([key, item]) => (
          <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key as typeof group)}
            className="rounded-lg border px-3 py-2 text-sm aria-pressed:bg-indigo-700 aria-pressed:text-white">
            {item.label} ({customers.filter(customer => customer.group === key && customer.due <= now).length})
          </button>
        ))}
      </nav>
      <form key={group} className="flex flex-wrap items-end gap-3" onSubmit={event => {
        event.preventDefault()
        const days = Number(new FormData(event.currentTarget).get('days'))
        if (!Number.isInteger(days) || days < 1) return
        const next = { ...settings, [group]: days }
        saveCareSettings(next)
        setSettings(next)
      }}>
        <label className="grid gap-1 text-sm">Nhắc gọi mỗi (ngày)
          <input name="days" required type="number" min="1" max="3650" step="1" defaultValue={settings[group]}
            className="w-36 rounded-lg border px-3 py-2" />
        </label>
        <button className="rounded-lg bg-indigo-700 px-3 py-2 text-sm text-white">Lưu chu kỳ</button>
        <span className="text-sm text-slate-500">Đang áp dụng {settings[group]} ngày cho nhóm này</span>
      </form>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={dueOnly} onChange={event => setDueOnly(event.target.checked)} />
        Chỉ hiện khách đến hạn
      </label>
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead><tr>{['Khách hàng', 'Lần gọi gần nhất', 'Lần gọi tiếp theo', 'Trạng thái', 'Thao tác'].map(label => <th scope="col" key={label} className="p-3">{label}</th>)}</tr></thead>
          <tbody>
            {rows.map(customer => <tr key={customer.key} className="border-t border-slate-200 dark:border-zinc-800">
              <td className="p-3">{customer.name}<br /><a href={`tel:${customer.phone}`} className="text-indigo-600 underline dark:text-indigo-300">{customer.phone}</a></td>
              <td className="p-3">{customer.lastCall ? date.format(customer.lastCall) : 'Chưa ghi nhận'}</td>
              <td className="p-3">{date.format(customer.due)}</td>
              <td className="p-3">{customer.due <= now ? <strong className="text-amber-700 dark:text-amber-300">Cần gọi CSKH</strong> : 'Chưa đến hạn'}</td>
              <td className="p-3"><button type="button" className="rounded-lg border px-3 py-2" onClick={() => {
                recordCareCall(customer.key)
                setNow(Date.now())
              }}>Ghi nhận đã gọi</button></td>
            </tr>)}
            {!rows.length && <tr><td colSpan={5} className="p-4 text-slate-500">Không có khách phù hợp.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}


