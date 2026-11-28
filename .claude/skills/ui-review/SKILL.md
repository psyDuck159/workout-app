---
name: ui-review
description: Rà soát và cải thiện UI/UX của workout-app (PWA mobile-first, cũng mở trên tablet/PC). Dùng khi thiết kế, sửa giao diện, thêm màn hình mới, hoặc khi người dùng nhắc tới UI, UX, giao diện, bố cục, màu sắc, responsive.
---

# UI review — workout-app

## Định hướng thiết kế (đã chốt với chủ dự án)

- **Phong cách: tối giản + năng động.** Nền trắng, chữ đen, nhiều khoảng trắng; **một** màu nhấn mạnh duy nhất để tạo năng lượng (tiến độ, trạng thái đang chọn, nav đang mở, kỷ lục, vòng timer). Không dùng gradient, bóng đổ nặng, hay nhiều màu cạnh tranh.
- **Chỉ giao diện sáng.** Không thêm dark mode. (Ảnh SVG tự có nền nên vẫn ổn khi hệ điều hành ở chế độ tối.)
- **PC/tablet: giữ một cột ở giữa** (`max-w-2xl mx-auto`). Không làm sidebar hay nhiều cột. Mọi thanh cố định (bottom nav, thanh nút dưới của player) cũng phải giới hạn cùng bề rộng với cột nội dung.
- Người dùng đang tập: mồ hôi, một tay, nhìn từ xa ~1m. Màn hình player ưu tiên chữ/số rất lớn, một hành động chính, vùng chạm lớn ở nửa dưới.

## Design token

Định nghĩa trong `src/app/globals.css` (`:root`) — **không** hardcode màu trong component; thêm token mới nếu cần.

- Màu nhấn: token `--brand` / `--brand-foreground` (dùng qua `bg-brand`, `text-brand`, …). Dùng cho chỉ báo, không cho đoạn văn dài. Chữ trên nền nhấn phải ≥ 4.5:1 (chữ thường) hoặc ≥ 3:1 (chữ ≥ 18.66px đậm).
- Nút chính vẫn là `primary` (đen). Nút phá hủy dùng `destructive`, chỉ ở dạng viền/chữ trừ hộp xác nhận.
- Chữ phụ: `text-muted-foreground` (đã chỉnh 0.5 để đạt 4.5:1 cả trên `bg-muted`).
- Số (rep, giây, timer, thống kê): luôn `tabular-nums`.
- Bo góc: `rounded-lg` cho thẻ/nút, `rounded-full` cho nút tròn và pill.
- **Một kiểu "đang chọn" cho mọi lựa chọn** (ChoiceGroup, pill số buổi, thời lượng, ngày tập, checkbox thẻ): viền màu nhấn + nền nhấn nhạt + dấu ✓. Không trộn nền đen / nền xám / viền đậm.

## Quy trình

1. **Chụp trước khi sửa** để có mốc so sánh:
   ```bash
   npm run build && npm run start -- -p 3100   # chạy nền
   npm run ui:shots                             # mobile + tablet + desktop, mọi trang
   npm run ui:shots -- http://localhost:3100 .ui-shots-after --only=mobile --pages=home,workout-set
   ```
   Ảnh ở `.ui-shots/<viewport>/<trang>.png` (gitignore). Script ở `scripts/ui-shots.ts` — thêm trang/trạng thái mới vào đó khi tạo màn hình mới.
2. **Xem ảnh bằng Read** và đối chiếu checklist bên dưới. Lưu ý: ảnh `fullPage` vẽ thanh nav cố định ở giữa trang — đó là hiện tượng của ảnh chụp, không phải lỗi.
3. Sửa → build lại → chụp lại đúng các trang đó → so sánh trước/sau. Không tuyên bố "đã đẹp hơn" khi chưa xem ảnh sau.
4. Chạy `npm run lint && npm run typecheck && npm test` và e2e liên quan (`npx playwright test e2e/release.spec.ts` có quét axe WCAG 2.2 AA). Nếu đổi chữ trên nút/heading, cập nhật selector trong `e2e/` và `scripts/ui-shots.ts`.

## Checklist

**Thứ bậc & bố cục**

- [ ] Mỗi màn hình có đúng **một** hành động chính, nổi bật nhất; hành động phụ nhỏ hơn rõ rệt.
- [ ] Thông tin quan trọng nhất nằm trong màn hình đầu tiên (412×915) không cần cuộn.
- [ ] Không lặp lại điều hướng đã có ở bottom nav bằng các thẻ "Mở …".
- [ ] Khoảng cách theo thang 4/8px (`gap-2/3/4/6/8`), các khối cùng cấp cách đều nhau.

**Responsive (390–430 / 820 / 1440px)**

- [ ] Không cuộn ngang; chữ tiếng Việt dài không bị cắt mất nghĩa (ưu tiên xuống dòng hơn `truncate`).
- [ ] Trên PC: nội dung, bottom nav và thanh nút cố định cùng bề rộng, căn giữa.
- [ ] Nút chính trên mobile nằm trong vùng ngón cái (nửa dưới), chiều rộng đầy đủ.

**Tương tác & khả năng tiếp cận**

- [ ] Vùng chạm ≥ 44×44px (player ≥ 48px).
- [ ] Tương phản chữ ≥ 4.5:1, thành phần UI/viền chỉ báo ≥ 3:1 (thanh tiến độ trống cũng phải thấy được rãnh).
- [ ] Có đủ trạng thái: rỗng, đang tải (giữ chỗ, không nhảy layout), lỗi, thành công.
- [ ] Trạng thái chọn không chỉ dựa vào màu (có ✓ hoặc chữ đậm).
- [ ] Chuyển động tôn trọng `prefers-reduced-motion`.

**Năng động nhưng tối giản**

- [ ] Màu nhấn xuất hiện ở tiến độ/thành tích, không rải khắp nơi.
- [ ] Khoảnh khắc thành công (xong hiệp, xong buổi, kỷ lục) có phản hồi rõ: số lớn, màu nhấn, micro-animation ngắn (≤ 300ms).
- [ ] Số liệu hiển thị dạng "chỉ số lớn + nhãn nhỏ" thay vì câu văn.

## Ghi nhận

Kết quả audit và backlog UI ở `docs/UI_AUDIT.md`. Cập nhật trạng thái mục ở đó khi sửa xong.
