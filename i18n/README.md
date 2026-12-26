# Lớp tiếng Việt

Mã gốc để nguyên. Mọi thứ của bản Việt nằm trong `i18n/`, chạy `build.mjs` thì ra bản chơi được trong `dist/`.

| File | Việc |
|---|---|
| `vi.json` | Từ điển. `text`: câu Trung -> câu Việt, `⟦0⟧` là chỗ điền số hay tên, đổi thứ tự được. `ctx`: câu có nhiều cách dịch theo chỗ dùng. `regex`: mẫu dò chữ. |
| `code.mjs` | Vài chỗ phải đổi mã: đơn vị số, dấu cách khi ghép tên, độ dài tên, từ cấm. |
| `vi.css` | Chỉnh giao diện cho chữ Việt dài hơn. |
| `build.mjs`, `lib.mjs`, `test.mjs` | Dựng và kiểm. |

## Dựng và kiểm

```
npm install && npm install --prefix i18n
node i18n/build.mjs
node i18n/test.mjs
```

- `dist/vi/index.html`: bản một người, mở là chơi.
- `dist/vi-server/`: bản nhiều người, `node server/index.js`.

## Kéo cập nhật từ bản gốc

```
git fetch upstream
git switch main && git merge --ff-only upstream/main && git push origin main
git switch viet && git merge main
node i18n/build.mjs
```

1. `main` luôn giống hệt bản gốc, không commit gì vào đó.
2. Câu mới chưa dịch nằm trong `dist/vi-thieu.json`, kèm file và dòng. Dịch xong thêm vào `text` của `vi.json`, dựng lại tới khi còn 0 (`--strict` để chặn).
3. Nếu build báo "đoạn cần vá có 0 lần" thì bản gốc đã sửa đúng chỗ đó, chỉnh lại mục tương ứng trong `code.mjs`.
4. Chạy `node i18n/test.mjs`.

## Gửi PR cho bản gốc

Tách nhánh từ `main`, không từ `viet`, để PR không dính phần tiếng Việt:

```
git switch -c fix/ten-loi main
```
