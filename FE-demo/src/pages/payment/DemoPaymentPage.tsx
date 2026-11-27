import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { demoFetch } from '../../demo/data'

export function DemoPaymentPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const id = params.get('id')

  async function completePayment() {
    const response = await demoFetch(`/api/Checkout/${id}/simulate-payment`, { method: 'POST' })
    const result = await response.json()
    if (!response.ok) {
      setError(result.message)
      return
    }
    navigate(`/payment-success?orderCode=${encodeURIComponent(result.orderCode)}`)
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-8 text-center">
      <h1 className="text-2xl font-bold">Đặt cọc mô phỏng</h1>
      <p>Xác nhận để cập nhật trạng thái đơn hàng mẫu trong trình duyệt.</p>
      <button type="button" className="rounded bg-blue-700 px-4 py-2 text-white" onClick={() => void completePayment()}>
        Xác nhận đặt cọc mẫu
      </button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <Link to="/payment-failed" className="block underline">Thử giao dịch thất bại</Link>
    </main>
  )
}

