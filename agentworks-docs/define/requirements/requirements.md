# Requirements Document

## Intent Check

- **User Request**: Xây web shop Take Ownership cho thiết bị điện tử đã qua sử dụng
- **Request Type**: New Project (Greenfield)
- **Scope Estimate**: System-wide (frontend + backend + database + tests)
- **Complexity Estimate**: Moderate
- **Detail Level**: Lean

---

## Functional Requirements

### FR1 - Trang chủ (Home Page)
- Hiển thị grid sản phẩm: ảnh, tên, giá, badge tình trạng (grade), % pin dạng số
- Tìm kiếm theo tên (case-insensitive)
- Lọc theo danh mục (category) và tình trạng (grade)
- Thiết bị hết hàng hiển thị "Sold out"

### FR2 - Trang sản phẩm (Product Page)
- Hiển thị ảnh, mô tả, giá, grade với ý nghĩa, thanh pin (battery bar), tồn kho
- Bộ chọn số lượng (quantity picker)
- Nút "Thêm vào giỏ"

### FR3 - Giỏ hàng (Cart)
- Số lượng sản phẩm trong giỏ (tổng units) luôn hiện trên header
- Thay đổi số lượng, xóa dòng
- Hiển thị tạm tính (subtotal), phí ship, tổng

### FR4 - Thanh toán (Checkout)
- Khách nhập: tên, số điện thoại, email, địa chỉ (tất cả bắt buộc)
- Trường trống → hiển thị lỗi, không tạo đơn
- Sau khi đặt → trang xác nhận với mã đơn hàng và tổng tiền

### FR5 - Admin: Quản lý sản phẩm
- Bảng sản phẩm có grade và pin
- Thêm và sửa sản phẩm
- Ảnh mới có thể để trống hoặc dùng ảnh có sẵn trong seed/images/

### FR6 - Admin: Quản lý đơn hàng
- Bảng đơn hàng mới nhất trước: mã đơn, khách hàng, tổng, trạng thái

### FR7 - Dữ liệu mẫu
- Khởi động lần đầu: tải 10 sản phẩm từ seed/seed-products.json
- `npm run seed` reset database về dữ liệu mẫu

### FR8 - Quy tắc nghiệp vụ
- Grade: A (Như mới), B (Trầy nhẹ), C (Trầy rõ), Parts (Lấy linh kiện)
- Pin: số nguyên 0-100, bắt buộc với Laptop/Phone/Tablet; Accessory không có
- Tiền: VND nguyên, hiển thị "190.000 ₫"
- Ship: miễn phí từ 500.000 ₫; ngược lại 30.000 ₫
- Đặt hàng: trừ tồn kho, không cho mua vượt tồn hoặc hết hàng

---

## Non-Functional Requirements

- **NFR1**: Chạy local với `npm run dev`, không cần internet (ngoại trừ Google Fonts)
- **NFR2**: Dữ liệu tồn tại sau restart
- **NFR3**: `npm test` chạy Vitest + pytest + Playwright, tất cả pass
- **NFR4**: Giao diện theo brand docs/BRAND.md
- **NFR5**: Backend là source of truth cho giá và tồn kho

---

## Out of Scope

- Extras (sort, cart persist, validation nâng cao, delete product, change order status, order lookup, admin overview)
- Đăng nhập, thanh toán online, upload ảnh, dark mode, mobile layout, deployment

---

## Success Criteria

1. `npm install` + `npm run dev` → home page hiện 10 sản phẩm mẫu đúng
2. Search, filter hoạt động đúng
3. Mua hàng end-to-end: thêm giỏ → checkout → xác nhận → tồn kho giảm → hiện trong admin
4. Ship và tổng đúng quy tắc; không mua được khi hết hoặc vượt tồn
5. Admin thêm/sửa sản phẩm → store cập nhật ngay
6. Data tồn tại sau restart; `npm run seed` reset được
7. `npm test` pass, có test cho shipping và stock
8. Giao diện đúng brand
