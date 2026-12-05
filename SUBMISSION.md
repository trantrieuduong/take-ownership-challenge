# SUBMISSION

## Thành viên nhóm
- [Trần Triều Dương](https://github.com/trantrieuduong)
- [Văn Phú Hiền](https://github.com/VanPhuHien)
- [Võ Lê Khánh Duy](https://github.com/VoLeKhanhDuy-2005)

## URL app
<!-- Điền URL khi deploy. Nếu chạy local: http://localhost:5173 -->
http://localhost:5173

---

## Kết quả đã đạt được

### Phần bắt buộc (Store + Admin)

| Tiêu chí | Trạng thái |
|---|---|
| Home page: grid 10 sản phẩm mẫu, ảnh, giá, grade, pin | Đạt |
| Search theo tên (case-insensitive) | Đạt |
| Filter theo category, filter theo grade | Đạt |
| Hiển thị "Sold out" cho sản phẩm hết hàng | Đạt |
| Product page: ảnh, mô tả, giá, grade badge, battery bar, tồn kho, qty picker | Đạt |
| Add to cart, số lượng giỏ hiển thị trên header | Đạt |
| Cart: thay đổi số lượng, xóa dòng, subtotal, shipping, total | Đạt |
| Checkout: 4 trường bắt buộc, lỗi khi để trống, không tạo đơn khi lỗi | Đạt |
| Confirmation page: hiển thị mã đơn hàng và tổng tiền | Đạt |
| Admin Products: bảng sản phẩm, thêm, sửa sản phẩm | Đạt |
| Admin Orders: bảng đơn hàng mới nhất trước, mã đơn, khách, tổng, trạng thái | Đạt |
| Phí ship: miễn phí >= 500.000 ₫, ngược lại 30.000 ₫ | Đạt |
| Stock: trừ khi đặt hàng, không mua vượt tồn, không mua hết hàng | Đạt |
| Seed: `npm run seed` reset về 10 sản phẩm mẫu | Đạt |
| Tests: `npm test` pass (30 pytest + 15 vitest) | Đạt |
| Brand: Instrument Sans/Serif/JetBrains Mono, màu Sea Green/Marigold/Coral | Đạt |

### Extras đã làm
- Sort sản phẩm theo giá (thấp → cao, cao → thấp) và theo pin (cao → thấp, thấp → cao), sản phẩm không có pin nằm cuối
- Giỏ hàng lưu vào localStorage, sống qua refresh trang
- Xóa sản phẩm (chặn xóa khi sản phẩm đã nằm trong đơn hàng)
- Đổi trạng thái đơn hàng (Mới / Đang giao / Hoàn tất / Đã hủy), hủy đơn hoàn lại tồn kho
- Tra cứu đơn hàng theo mã đơn (trang công khai /lookup)
- Trang tổng quan admin (/admin): số sản phẩm, đơn hàng, doanh thu, đơn theo trạng thái, 5 đơn mới nhất

### Những gì chưa xong
- Extras: validation phone/email nâng cao
- E2E Playwright test chưa được chạy với Chrome thực (cần app đang chạy)

### Bước cài thêm
Không cần bước cài thêm. Chỉ cần:
```
npm install
npm run dev
```

---

## Tính năng tự chọn thêm
- Sort theo giá/pin, giỏ hàng sống qua refresh, xóa sản phẩm, đổi trạng thái đơn, tra cứu đơn, trang tổng quan admin (xem Extras).
