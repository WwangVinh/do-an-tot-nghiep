# CMC Automotive Demo

Bản demo cục bộ của website bán xe dành cho thực hành và trình bày. Chạy bằng Vite, ảnh được đóng gói cùng mã nguồn, dữ liệu phát sinh lưu trong localStorage của trình duyệt.

```powershell
cd FE-demo
npm ci
npm run dev
```

Mở http://localhost:5175. Node.js 24 đã được dùng để kiểm tra bản này.

- Duyệt xe, lọc danh sách, mở chi tiết, xem bảng giá, tin tức và showroom.
- Gửi yêu cầu tư vấn, lái thử, trả góp hoặc ký gửi bằng thông tin giả để thực hành.
- Dùng mã **DEMO5** khi đặt xe. Chọn **Xác nhận đặt cọc mẫu** trên màn hình thanh toán mô phỏng.
- Tra đơn có sẵn bằng số **0901234567** và dùng số này để thử gửi đánh giá.
- Chat tư vấn dùng câu trả lời mẫu dựa trên từ khóa.
- Để khôi phục dữ liệu gốc, xóa dữ liệu trang cho `http://localhost:5175` trong trình duyệt rồi tải lại.
- Chạy `npm run build` để tạo bản tĩnh trong `dist`.

Mở http://localhost:5175/admin để quản trị dữ liệu demo. Thay đổi giá xe và đơn hàng dùng chung localStorage với trang bán xe.

Bản quản trị lấy mã nguồn từ FE-admin. Mở http://localhost:5175/admin/ để vào thẳng với quyền Admin mặc định.

