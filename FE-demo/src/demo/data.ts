import { vehicleDetails, vehicleNotes } from './vehicleDetails'
import { CAR_PRODUCT_CATALOG } from '../pages/products/carProductCatalog'
import { mockNewsPosts } from '../pages/news/newsMockData'
import banner1 from '../assets/images/banner1.jpg'
import banner2 from '../assets/images/banner2.jpg'
import banner3 from '../assets/images/banner3.jpg'
import banner4 from '../assets/images/banner4.jpg'

const prefix = 'cmc-car-demo:v1:'

function read<T>(key: string, initial: T): T {
  const saved = localStorage.getItem(prefix + key)
  return saved ? JSON.parse(saved) as T : initial
}

function save<T>(key: string, value: T) {
  localStorage.setItem(prefix + key, JSON.stringify(value))
  return value
}

const showrooms = [
  { showroomId: 1, name: 'Showroom Cầu Giấy', fullAddress: 'Cầu Giấy, Hà Nội' },
  { showroomId: 2, name: 'Showroom Thanh Xuân', fullAddress: 'Thanh Xuân, Hà Nội' },
  { showroomId: 3, name: 'Showroom Thủ Đức', fullAddress: 'Thủ Đức, TP. Hồ Chí Minh' },
].map(showroom => ({
  ...showroom, showroomName: showroom.name, address: showroom.fullAddress, hotline: '0900000000',
  province: showroom.showroomId === 3 ? 'TP. Hồ Chí Minh' : 'Hà Nội', district: showroom.name.replace('Showroom ', ''),
  quantity: 4, availableQuantity: 4, stockQuantity: 4, totalQuantity: 4, carColorId: 1,
}))

const cars = Object.entries(CAR_PRODUCT_CATALOG).map(([key, car], index) => {
  const details = vehicleDetails[key as keyof typeof vehicleDetails]
  const price = (Number(car.priceText.replace(/\D/g, '')) || 790) * 1_000_000
  return {
    carId: index + 1, name: car.name, model: car.name, brand: 'VinFast', imageUrl: car.imageSrc,
    price, year: 2026, condition: index % 4 === 3 ? 'Used' : 'New', status: 'Available', mileage: index % 4 === 3 ? 12_000 : 0,
    fuelType: 'Điện', transmission: 'Số tự động', bodyStyle: index === 0 ? 'Hatchback' : index >= 8 ? 'MPV' : 'SUV', totalQuantity: 12,
    showrooms: showrooms.map(showroom => showroom.name).join(', '),
    description: details.overview,
    colors: [{ carColorId: 1, colorName: 'Trắng', hexCode: '#ffffff', imageUrl: car.imageSrc }],
    pricingVersions: [
      { pricingVersionId: 1, name: 'Tiêu chuẩn', priceVnd: price, sortOrder: 1 },
      { pricingVersionId: 2, name: 'Nâng cao', priceVnd: price + 35_000_000, sortOrder: 2 },
    ],
    specifications: [
      { category: 'Cấu hình mẫu', items: [
        { specName: 'Kiểu xe', specValue: details.body },
        { specName: 'Số chỗ', specValue: String(details.seats) },
        { specName: 'Năng lượng', specValue: 'Điện' },
        { specName: 'Điều khiển', specValue: 'Số tự động' },
      ] },
      { category: 'Sử dụng', items: [
        { specName: 'Ngoại thất', specValue: details.exterior },
        { specName: 'An toàn', specValue: details.safety },
        { specName: 'Vận hành', specValue: details.performance },
        { specName: 'Nhu cầu', specValue: details.overview },
        { specName: 'Bố trí khoang xe', specValue: details.interior },
      ] },
    ],
    galleryImages: [
      { category: 'Overview', images: [{ title: car.name, description: details.overview, imageUrl: car.imageSrc }] },
    ],
    images360: [],
    demoDetails: { ...details, notes: vehicleNotes[key as keyof typeof vehicleNotes] },
    features: details.features.map((featureName, index) => ({ featureId: index + 1, featureName, icon: '' })),
  }
})

const articles = mockNewsPosts.map((post, index) => ({
  articleId: index + 1, title: post.title, thumbnail: post.imageSrc,
  isPublished: true, createdAt: new Date(Date.UTC(2026, 10, 20 - index)).toISOString(),
  content: `<p>${post.excerpt || post.title}</p><p>Tham khảo thông tin mẫu và đặt lịch lái thử tại showroom để tìm hiểu thêm về xe.</p>`,
  relatedCars: cars.slice(index % 5, index % 5 + 2),
}))

type Order = {
  id: number; orderId: number; orderCode: string; phone: string; fullName: string
  carName: string; totalAmount: number; createdAt: string; paymentStatus: string; status: string
}
const demoBanners = [banner1, banner2, banner3, banner4].map((imageUrl, index) => ({
  bannerId: index + 1, imageUrl, bannerName: 'Khám phá xe điện VinFast', title: 'Khám phá xe điện VinFast',
  isActive: true, sortOrder: index,
}))

function readDemoImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

const seededOrders: Order[] = [{
  id: 1, orderId: 1, orderCode: 'DEMO-0001', phone: '0901234567', fullName: 'Nguyễn Minh Anh',
  carName: cars[0].name, totalAmount: cars[0].price, createdAt: '2026-11-20T09:00:00+07:00',
  paymentStatus: 'Paid', status: 'Confirmed',
}]

function paginate<T>(items: T[], query: URLSearchParams) {
  const page = Math.max(1, Number(query.get('page') || query.get('pageNumber')) || 1)
  const pageSize = Math.max(1, Number(query.get('pageSize')) || 12)
  return {
    data: items.slice((page - 1) * pageSize, page * pageSize), page, currentPage: page,
    pageSize, totalPages: Math.ceil(items.length / pageSize), totalCount: items.length, totalItems: items.length,
  }
}

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').trim()

export async function demoFetch(input: string | URL, init?: { method?: string; body?: unknown; headers?: HeadersInit }): Promise<Response> {
  const url = new URL(input, location.origin)
  const path = url.pathname.replace(/^\/api\//i, '').toLowerCase()
  const query = url.searchParams
  const method = (init?.method ?? 'GET').toUpperCase()
  const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body
  const ok = (data: unknown) => Response.json(data)
  const fail = (message: string, status = 404) => Response.json({ message }, { status })
  const allCars = getDemoAdminData().cars.filter(car => !read<number[]>('deleted-cars', []).includes(car.carId))
  const [, id = ''] = path.split('/')
  const orders = read('orders', seededOrders)

  if (path === 'auth/login' && method === 'POST') {
    return (body?.Username ?? body?.username) === 'admin' && (body?.Password ?? body?.password) === 'demo123'
      ? ok({ success: true, token: 'local-demo', userId: 1, username: 'admin', role: 'Admin' })
      : fail('Dùng tài khoản admin / demo123.', 401)
  }

  const admin = getDemoAdminData()
  if (path === 'admin/dashboard/summary') {
    const paid = orders.filter(order => order.paymentStatus === 'Paid')
    const revenue = paid.reduce((total, order) => total + order.totalAmount, 0)
    return ok({
      days: Number(query.get('days')) || 30, revenue, orders: orders.length, bookings: admin.bookings.length,
      activeUsers: 1, activeCars: allCars.length,
      inventoryQuantity: allCars.reduce((total, car) => total + car.totalQuantity, 0),
      revenueByMonth: [{ label: 'Demo', value: revenue }],
      ordersByWeek: [{ label: 'Demo', value: orders.length }],
      bookingByStatus: [{ status: 'Pending', count: admin.bookings.length }],
      recentOrders: orders.map(order => ({ ...order, customerName: order.fullName, amount: order.totalAmount, orderDate: order.createdAt })),
    })
  }

  const orderRows = orders.map(order => ({ ...order, customerName: order.fullName, customerPhone: order.phone, orderDate: order.createdAt }))
  if (path === 'admin/orders' && method === 'GET') return ok(paginate(orderRows, query))
  if (path === 'admin/orders' && method === 'POST') {
    return demoFetch('/api/public/orders/checkout', { method, body })
  }
  const orderRoute = path.match(/^admin\/orders\/(\d+)(?:\/(status|payments))?$/)
  if (orderRoute) {
    const order = orderRows.find(entry => entry.orderId === Number(orderRoute[1]))
    if (!order) return fail('Không tìm thấy đơn mẫu.')
    if (method === 'GET') return ok({ ...order, orderItems: [], payments: [] })
    if (orderRoute[2] === 'status') {
      updateDemoOrder(order.orderId, body.status ?? body.Status)
      return ok({ message: 'Đã cập nhật đơn mẫu.' })
    }
    return demoFetch(`/api/checkout/${order.orderId}/simulate-payment`, { method: 'POST' })
  }

  const deletedCars = read<number[]>('deleted-cars', [])
  if (path === 'admin/cars' && method === 'GET') {
    const search = normalize(query.get('search') || '')
    return ok(paginate(admin.cars.map(car => ({ ...car, isDeleted: deletedCars.includes(car.carId) }))
      .filter(car => normalize(`${car.name} ${car.brand}`).includes(search) &&
        (!query.get('isDeleted') || String(car.isDeleted) === query.get('isDeleted'))), query))
  }
  const carRoute = path.match(/^admin\/cars\/(?:full\/)?(\d+)(?:\/(softdeletecar|restore))?$/)
  if (carRoute) {
    const car = admin.cars.find(entry => entry.carId === Number(carRoute[1]))
    if (!car) return fail('Không tìm thấy xe mẫu.')
    if (method === 'GET') return ok({ ...car, isDeleted: deletedCars.includes(car.carId) })
    if (carRoute[2]) {
      save('deleted-cars', carRoute[2] === 'restore' ? deletedCars.filter(carId => carId !== car.carId) : [...new Set([...deletedCars, car.carId])])
      return ok({ message: 'Đã cập nhật xe mẫu.' })
    }
    if (body instanceof FormData) {
      const price = Number(body.get('Price'))
      const changes = {
        name: String(body.get('Name')), brand: String(body.get('Brand')), model: String(body.get('Model') ?? ''),
        year: Number(body.get('Year')), description: String(body.get('Description') ?? ''),
        condition: String(body.get('Condition') ?? car.condition), status: String(body.get('Status') ?? car.status),
        price, totalQuantity: Number(body.get('Quantity') ?? car.totalQuantity),
      }
      save('car-edits', { ...read('car-edits', {}), [car.carId]: changes })
      return ok({ message: 'Đã lưu xe mẫu.' })
    }
  }

  const bookingChanges = read<Record<number, { status: string; note?: string }>>('booking-changes', {})
  const bookingRows = admin.bookings.map(request => ({
    ...request, bookingId: request.id, ...bookingChanges[request.id], status: bookingChanges[request.id]?.status ?? 'Pending', note: bookingChanges[request.id]?.note ?? request.customerNote,
  }))
  if (path === 'admin/bookings/list') return ok(paginate(bookingRows.filter(row => !query.get('status') || row.status === query.get('status')), query))
  if (path === 'admin/bookings/stats') return ok(Object.fromEntries([...new Set(bookingRows.map(row => row.status))].map(status => [status, bookingRows.filter(row => row.status === status).length])))
  if (path === 'admin/bookings/pending-tech') return ok(bookingRows.filter(row => row.status === 'PendingTechCheck'))
  const bookingRoute = path.match(/^admin\/bookings\/(?:detail\/)?(-?\d+)(?:\/([\w-]+))?$/)
  if (bookingRoute) {
    const booking = bookingRows.find(row => row.bookingId === Number(bookingRoute[1]))
    if (!booking) return fail('Không tìm thấy lịch mẫu.')
    if (method === 'GET') return ok(booking)
    const statuses: Record<string, string> = {
      consult: 'Consulted', 'send-tech': 'PendingTechCheck', 'tech-result': body?.isApproved ? 'TechApproved' : 'Consulted',
      confirm: 'Confirmed', complete: 'Completed', 'no-show': 'NoShow', cancel: 'Cancelled',
    }
    const status = statuses[bookingRoute[2]]
    if (!status) return fail('Thao tác lịch hẹn chưa được hỗ trợ.')
    save('booking-changes', { ...bookingChanges, [booking.bookingId]: { status, updatedAt: new Date().toISOString(), note: Object.values(body ?? {}).find(value => typeof value === 'string') ?? booking.note } })
    return ok({ message: 'Đã cập nhật lịch mẫu.' })
  }

  const consignmentChanges = read<Record<number, { status: string; note: string }>>('consignment-changes', {})
  const consignmentRows = admin.consignments.map(request => ({ ...request, consignmentId: request.id, ...consignmentChanges[request.id], status: consignmentChanges[request.id]?.status ?? 'Pending' }))
  if (path === 'consignments/admin') return ok(paginate(consignmentRows, query))
  const consignmentRoute = path.match(/^consignments\/admin\/(-?\d+)$/)
  if (consignmentRoute) {
    const request = consignmentRows.find(row => row.id === Number(consignmentRoute[1]))
    if (!request) return fail('Không tìm thấy yêu cầu ký gửi.')
    if (method === 'GET') return ok(request)
    save('consignment-changes', { ...consignmentChanges, [request.id]: { status: body.status, note: body.note } })
    return ok({ message: 'Đã cập nhật ký gửi mẫu.' })
  }

  if (path === 'admin/showrooms' && method === 'GET') return ok(admin.showrooms)
  if (path === 'admin/showrooms' && method === 'POST') {
    const added = read<typeof showrooms>('extra-showrooms', [])
    const showroom = { ...showrooms[0], showroomId: Date.now(), name: body.Name,
      province: body.Province, district: body.District, streetAddress: body.StreetAddress,
      fullAddress: [body.StreetAddress, body.District, body.Province].filter(Boolean).join(', '), hotline: body.Hotline }
    save('extra-showrooms', [...added, showroom])
    return ok({ message: 'Đã lưu showroom mẫu.' })
  }
  if (path === 'admin/upload' && method === 'POST' && body instanceof FormData) {
    const file = body.get('file')
    if (!(file instanceof File) || file.size > 1_000_000) return fail('Chọn ảnh nhỏ hơn 1 MB cho bản demo.', 400)
    return ok({ imageUrl: await readDemoImage(file) })
  }
  if (path === 'admin/carinventories/update-stock' && method === 'PUT') {
    const car = admin.cars.find(entry => entry.carId === Number(body.carId))
    const quantity = Number(body.quantity)
    if (!car || !Number.isSafeInteger(quantity) || quantity < 0) return fail('Số lượng tồn kho không hợp lệ.', 400)
    const edits = read<Record<number, object>>('car-edits', {})
    save('car-edits', { ...edits, [car.carId]: { ...edits[car.carId], price: car.price, totalQuantity: car.totalQuantity + quantity } })
    return ok({ message: 'Đã nhập kho mẫu.' })
  }
  const inventoryCar = path.match(/^admin\/carinventories\/car\/(\d+)$/)
  if (inventoryCar) {
    const car = admin.cars.find(entry => entry.carId === Number(inventoryCar[1]))
    if (!car) return fail('Không tìm thấy xe mẫu.')
    return ok({ carId: car.carId, carName: car.name, totalQuantity: car.totalQuantity,
      details: showrooms.map(showroom => ({ ...showroom, showroomName: showroom.name, quantity: Math.floor(car.totalQuantity / showrooms.length) })) })
  }
  const showroomCars = path.match(/^admin\/showrooms\/(\d+)\/cars$/)
  if (showroomCars) return ok({ showroomInfo: admin.showrooms.find(showroom => showroom.showroomId === Number(showroomCars[1])),
    inventory: allCars.map(car => ({ ...car, mainImageUrl: car.imageUrl, quantity: Math.floor(car.totalQuantity / showrooms.length), displayStatus: car.status })) })

  const collections = {
    'admin/features': { id: 'featureId', seed: [{ featureId: 1, featureName: 'Camera lùi' }], paged: false },
    'admin/articles': { id: 'articleId', seed: articles, paged: true },
    'admin/banners': { id: 'bannerId', seed: demoBanners, paged: false },
    'admin/promotions': { id: 'promotionId', seed: [{ promotionId: 1, code: 'DEMO5', description: 'Ưu đãi demo', discountPercentage: 5, status: 'Active', startDate: '2026-01-01', endDate: '2029-12-31', maxUsage: 100, carId: null }], paged: false },
    'admin/users': { id: 'userId', seed: [{ userId: 1, username: 'admin', fullName: 'Admin Demo', role: 'Admin', isActive: true }], paged: true },
    'notifications': { id: 'notificationId', seed: [{ notificationId: 1, title: 'Chào mừng đến bản demo', content: 'Dữ liệu được lưu trên trình duyệt.', createdAt: '2026-11-27', isRead: false }], paged: true },
  }
  for (const [key, collection] of Object.entries(collections)) {
    if (path !== key && !path.startsWith(key + '/')) continue
    const records = read<Record<string, unknown>[]>(key, collection.seed)
    const segment = path.slice(key.length + 1).split('/')[0]
    const recordId = Number(segment)
    const record = records.find(entry => entry[collection.id] === recordId)
    if (method === 'GET') {
      if (segment) return record ? ok(record) : fail('Không tìm thấy dữ liệu mẫu.')
      const search = normalize(query.get('search') || '')
      const result = records.filter(entry => normalize(String(entry.title ?? entry.name ?? entry.username ?? '')).includes(search))
      return ok(collection.paged ? paginate(result, query) : result)
    }
    if (segment === 'upload-image' && body instanceof FormData) {
      const file = body.get('file')
      if (!(file instanceof File) || file.size > 1_000_000) return fail('Chọn ảnh nhỏ hơn 1 MB cho bản demo.', 400)
      const imageUrl = await readDemoImage(file)
      return ok({ imageUrl, message: 'Đã đọc ảnh mẫu.' })
    }
    if (method === 'POST') {
      const { password: _password, Password: _legacyPassword, ...fields } = body instanceof FormData ? Object.fromEntries(body) : (body ?? {})
      const created = { ...Object.fromEntries(Object.entries(fields).filter(([, value]) => !(value instanceof File))), [collection.id]: Date.now(), createdAt: new Date().toISOString() }
      save(key, [...records, created])
      return ok({ data: created, message: 'Đã tạo dữ liệu mẫu.' })
    }
    if (!record) return fail('Không tìm thấy dữ liệu mẫu.')
    const { password: _password, Password: _legacyPassword, ...fields } = body ?? {}
    const updated = { ...record, ...fields }
    if (key === 'notifications') updated.isRead = true
    if (key === 'admin/users' && query.has('action')) updated.isActive = !record.isActive
    save(key, method === 'DELETE' ? records.filter(entry => entry !== record) : records.map(entry => entry === record ? updated : entry))
    return ok({ data: updated, message: 'Đã lưu dữ liệu mẫu.' })
  }

  if (method === 'GET') {
    if (path === 'cars') {
      const search = normalize(query.get('search') || '')
      const filtered = allCars.filter(car =>
        normalize(`${car.name} ${car.brand} ${car.model}`).includes(search) &&
        (['brand', 'fuelType', 'condition', 'transmission', 'bodyStyle'] as const).every(key =>
          !query.has(key) || normalize(car[key]) === normalize(query.get(key)!)) &&
        car.year >= Number(query.get('minYear') || 0) && car.year <= Number(query.get('maxYear') || Infinity) &&
        car.price >= Number(query.get('minPrice') || 0) && car.price <= Number(query.get('maxPrice') || Infinity))
      return ok(paginate(filtered, query))
    }
    if (path === 'cars/latest' || path === 'cars/best-sellers') {
      const ranked = path.endsWith('latest') ? [...allCars].reverse() : allCars
      return ok({ data: ranked.slice(0, Number(query.get('limit') || 6)) })
    }
    if (/^cars\/\d+$/.test(path)) {
      const car = allCars.find(entry => entry.carId === Number(id))
      return car ? ok({ data: car }) : fail('Không tìm thấy xe mẫu.')
    }
    if (path === 'banners') return ok({ data: read('admin/banners', demoBanners).filter(banner => banner.isActive) })
    if (path === 'pricing/cars') return ok({ data: allCars.map(car => ({ ...car, versions: car.pricingVersions })) })
    if (path === 'showrooms' || path.endsWith('/showrooms')) return ok(admin.showrooms)
    if (path.endsWith('/accessories')) return ok([
      { accessoryId: 1, name: 'Thảm sàn', price: 1_500_000 },
      { accessoryId: 2, name: 'Camera hành trình', price: 3_000_000 },
    ])
    if (path.endsWith('/depositpercentage')) return ok({ value: '10', data: { value: '10' } })
    if (path === 'public/articles') return ok(paginate(
      read('admin/articles', articles).filter(article => article.isPublished).filter(article => normalize(article.title).includes(normalize(query.get('search') || ''))), query))
    if (path.startsWith('public/articles/')) {
      const article = read('admin/articles', articles).find(entry => entry.articleId === Number(path.split('/').at(-1)))
      return article?.isPublished ? ok(article) : fail('Không tìm thấy bài viết.')
    }
    if (path.endsWith('check-promotion')) {
      const promotion = read('admin/promotions', [{ code: 'DEMO5', discountPercentage: 5, status: 'Active', carId: null as number | null }]).find(promo => promo.status === 'Active' && promo.code.toUpperCase() === query.get('code')?.toUpperCase() && (promo.carId == null || promo.carId === Number(query.get('carId'))))
      return promotion ? ok({ discountPercentage: promotion.discountPercentage }) : fail('Không tìm thấy mã ưu đãi đang áp dụng.')
    }
    const phone = query.get('phone')?.trim()
    const customerOrders = orders.filter(order => order.phone === phone)
    if (path.endsWith('/by-phone')) return ok(customerOrders)
    if (path.endsWith('/lookup')) {
      const order = customerOrders.find(entry => entry.orderCode === query.get('code'))
      return order ? ok(order) : fail('Không tìm thấy đơn hàng.')
    }
    if (path === 'reviews/verify-phone') {
      const order = customerOrders.find(entry => entry.paymentStatus === 'Paid')
      return order ? ok({ fullName: order.fullName }) : fail('Dùng số mẫu 0901234567 để thử đánh giá.')
    }
    if (path.startsWith('reviews/car/')) return ok(read(path, [
      { reviewId: 1, fullName: 'Minh Anh', rating: 5, comment: 'Xe chạy êm, dễ sử dụng trong phố.', createdAt: '2026-11-20' },
      { reviewId: 2, fullName: 'Gia Huy', rating: 4, comment: 'Khoang lái thoải mái, tư vấn rõ ràng.', createdAt: '2026-11-21' },
    ]))
  }

  if (path === 'public/orders/checkout') {
    const orderId = Date.now()
    const car = allCars.find(entry => entry.carId === Number(body.carId))
    const order: Order = {
      ...body, id: orderId, orderId, orderCode: `DEMO-${orderId}`,
      phone: String(body.phone ?? body.customerPhone ?? '').trim(), fullName: body.fullName ?? body.customerName ?? '',
      carName: car?.name ?? '', totalAmount: car?.price ?? 0, createdAt: new Date().toISOString(),
      paymentStatus: 'Unpaid', status: 'Pending',
    }
    save('orders', [...orders, order])
    return ok({ ...order, data: order, checkoutUrl: `/demo-payment?id=${orderId}` })
  }
  if (method === 'POST' && /^checkout\/\d+\/simulate-payment$/.test(path)) {
    const order = orders.find(entry => entry.orderId === Number(id))
    if (!order || order.status === 'Cancelled') return fail('Đơn mẫu không còn hiệu lực.')
    const paid = { ...order, status: 'Confirmed', paymentStatus: 'Paid' }
    save('orders', orders.map(entry => entry.orderId === paid.orderId ? paid : entry))
    return ok(paid)
  }
  if (/^checkout\/\d+\/(pay|confirm)$/.test(path)) {
    const order = orders.find(entry => entry.orderId === Number(id))
    if (!order) return fail('Không tìm thấy đơn hàng.')
    return ok({ ...order, checkoutUrl: `/demo-payment?id=${id}` })
  }
  if (/^public\/orders\/\d+\/cancel$/.test(path)) {
    const orderId = Number(path.split('/')[2])
    save('orders', orders.map(order => order.orderId === orderId ? { ...order, status: 'Cancelled' } : order))
    return ok({ message: 'Đã hủy đơn mẫu.' })
  }
  if (path === 'aiadvisor/chat') {
    const message = normalize(String(body.message ?? ''))
    const matching = cars.filter(car => message.includes(normalize(car.name)) ||
      normalize(car.name).split(' ').some(word => word.startsWith('vf') && message.includes(word)))
    const suggestions = matching.length ? matching : [...cars].sort((a, b) => a.price - b.price).slice(0, 3)
    return ok({
      reply: `Tư vấn mẫu: bạn có thể tham khảo ${suggestions.map(car => car.name).join(', ')}. Xem bảng giá hoặc đặt lịch lái thử để so sánh.`,
      suggestedCarIds: suggestions.map(car => car.carId),
    })
  }
  if (path === 'reviews/submit') {
    const key = `reviews/car/${body.carId}`
    return (await demoFetch(`/api/${key}`)).json().then(existing => {
      const order = orders.find(entry => entry.phone === body.phone && entry.paymentStatus === 'Paid')
      if (!order) return fail('Vui lòng xác minh bằng số điện thoại có đơn đã thanh toán.', 400)
      save(key, [...existing, { ...body, fullName: order.fullName, reviewId: Date.now(), createdAt: new Date().toISOString() }])
      return ok({ message: 'Đã lưu đánh giá mẫu.' })
    })
  }
  if ((path === 'admin/cars/full' || path === 'admin/cars') && method === 'POST' && body instanceof FormData) {
    const base = cars[0]
    const price = Number(body.get('Price')) || base.price
    const name = String(body.get('Name'))
    const car = {
      ...base, carId: Date.now(), name, price, brand: String(body.get('Brand')), model: String(body.get('Model')),
      totalQuantity: Number(body.get('Quantity') ?? 0), year: Number(body.get('Year')), description: String(body.get('Description')),
      pricingVersions: [{ pricingVersionId: 1, name: 'Tiêu chuẩn', priceVnd: price, sortOrder: 1 }],
    }
    save('cars', [...read<typeof cars>('cars', []), car])
    return ok({ message: 'Đã lưu xe mẫu.', data: car })
  }
  if (['consult-requests', 'bookings/create', 'bookings/public-create', 'consignments'].includes(path)) {
    const entry = { ...body, id: Date.now(), createdAt: new Date().toISOString() }
    const seed = getDemoAdminData()
    const initial = path === 'bookings/create' ? seed.bookings.filter(request => request.id < 0)
      : path === 'consult-requests' ? seed.consultations.filter(request => request.id < 0)
      : path === 'consignments' ? seed.consignments.filter(request => request.id < 0) : []
    save(path, [...read<unknown[]>(path, initial), entry])
    return ok({ ...entry, success: true, data: entry, message: 'Đã lưu yêu cầu mẫu.' })
  }
  return fail('Chức năng này chưa có dữ liệu mẫu.')
}








export function getDemoAdminData() {
  const edits = read<Record<number, { price: number; totalQuantity: number }>>('car-edits', {})
  return {
    cars: [...cars, ...read<typeof cars>('cars', [])].map(car => {
      const edit = edits[car.carId]
      return edit ? { ...car, ...edit, pricingVersions: car.pricingVersions.map(version => ({
        ...version, priceVnd: version.priceVnd + edit.price - car.price,
      })) } : car
    }),
    orders: read('orders', seededOrders),
    showrooms: [...showrooms, ...read<typeof showrooms>('extra-showrooms', [])],
    articles: read('admin/articles', articles),
    bookings: [...read<AdminRequest[]>('bookings/create', [{ id: -1, customerName: 'Trần Minh', phone: '0900000001', customerNote: 'Muốn lái thử VF 6 tại Cầu Giấy.' }]), ...read<AdminRequest[]>('bookings/public-create', [])],
    consultations: read<AdminRequest[]>('consult-requests', [{ id: -2, fullName: 'Lê An', phone: '0900000002', customerNote: 'Cần báo giá trả góp VF 5.' }]),
    consignments: read<AdminRequest[]>('consignments', [{ id: -3, guestName: 'Phạm Linh', guestPhone: '0900000003', conditionDescription: 'Ký gửi xe điện đã qua sử dụng.' }]),
  }
}

type AdminRequest = {
  createdAt?: string
  id: number
  fullName?: string
  customerName?: string
  guestName?: string
  phone?: string
  customerPhone?: string
  guestPhone?: string
  customerNote?: string
  conditionDescription?: string
}

export function updateDemoCar(carId: number, price: number, totalQuantity: number) {
  save('car-edits', { ...read('car-edits', {}), [carId]: { price, totalQuantity } })
}

export function updateDemoOrder(orderId: number, status: string) {
  save('orders', read('orders', seededOrders).map(order => order.orderId === orderId ? { ...order, status } : order))
}

export function isDemoRequestHandled(id: number) {
  return read<number[]>('handled-requests', []).includes(id)
}

export function markDemoRequestHandled(id: number) {
  save('handled-requests', [...new Set([...read<number[]>('handled-requests', []), id])])
}







export const careGroups = {
  buyers: { label: 'Đã mua xe', days: 30 },
  tested: { label: 'Đã lái thử', days: 7 },
  booked: { label: 'Đã đặt lịch', days: 3 },
  consulted: { label: 'Đăng ký tư vấn', days: 5 },
  consignments: { label: 'Ký gửi xe', days: 7 },
}

export function getCareSettings() {
  return { buyers: 30, tested: 7, booked: 3, consulted: 5, consignments: 7, ...read<Partial<Record<keyof typeof careGroups, number>>>('care-settings', {}) }
}

export function saveCareSettings(settings: ReturnType<typeof getCareSettings>) {
  save('care-settings', settings)
}

export function recordCareCall(key: string) {
  save('care-calls', { ...read<Record<string, number>>('care-calls', {}), [key]: Date.now() })
}

export function getCareCustomers() {
  const admin = getDemoAdminData()
  const calls = read<Record<string, number>>('care-calls', {})
  const bookings = read<Partial<Record<number, { status: string; updatedAt?: string }>>>('booking-changes', {})
  const contacts: { group: keyof typeof careGroups; name: string; phone: string; at?: string }[] = []
  for (const order of admin.orders) {
    if (order.paymentStatus === 'Paid' && order.status !== 'Cancelled') {
      contacts.push({ group: 'buyers', name: order.fullName, phone: order.phone, at: order.createdAt })
    }
  }
  for (const request of admin.bookings) {
    const change = bookings[request.id]
    if (change?.status === 'Cancelled') continue
    contacts.push({ group: change?.status === 'Completed' ? 'tested' : 'booked',
      name: request.customerName ?? request.fullName ?? 'Khách đặt lịch',
      phone: request.phone ?? request.customerPhone ?? '', at: change?.updatedAt ?? request.createdAt })
  }
  for (const [group, requests] of [['consulted', admin.consultations], ['consignments', admin.consignments]] as const) {
    for (const request of requests) contacts.push({
      group, name: request.fullName ?? request.customerName ?? request.guestName ?? 'Khách hàng',
      phone: request.phone ?? request.customerPhone ?? request.guestPhone ?? '', at: request.createdAt,
    })
  }
  const customers = new Map<string, { key: string; group: keyof typeof careGroups; name: string; phone: string; anchor: number; lastCall?: number }>()
  for (const contact of contacts) {
    const phone = contact.phone.replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0')
    if (!phone) continue
    const key = `${contact.group}:${phone}`
    const lastCall = calls[key]
    const anchor = Math.max(lastCall ?? 0, Date.parse(contact.at ?? '') || Date.parse('2026-11-20T09:00:00+07:00'))
    if ((customers.get(key)?.anchor ?? 0) > anchor) continue
    customers.set(key, { ...contact, phone, key, anchor, lastCall })
  }
  return [...customers.values()]
}


