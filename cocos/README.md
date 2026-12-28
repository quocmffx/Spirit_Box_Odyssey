# Linh Hạp: khung Cocos Creator 3.8

Lớp hiển thị tối giản: một thẻ Linh Hạp gồm linh thạch và lượt mở.

- `assets/scripts/cardView.ts`: hàm thuần `toCardView(snapshot)`, chỉ đọc snapshot.
- `assets/scripts/Main.ts`: component dựng thẻ trên Canvas.

Số đang hiển thị (12.345 linh thạch, 7 lượt mở) là **giá trị mẫu** (`SAMPLE_SNAPSHOT`), không phải dữ liệu người chơi. Chưa có tài khoản, mạng, lưu trữ hay logic kinh tế.

## Chạy trong Cocos Creator

1. Mở thư mục `cocos/` bằng Cocos Creator 3.8.
2. Tạo scene 2D (có sẵn Canvas), gắn component `Main` vào node `Canvas`.
3. Lưu scene và bấm Preview.

Repo chưa có sẵn scene và tệp `.meta`; editor sẽ tự sinh. Hãy commit `assets/` cùng các tệp `.meta`.

## Kiểm hàm thuần bằng tsc và node

Chạy trong `cocos/`, cần cài sẵn `tsc`:

```powershell
tsc assets/scripts/cardView.ts --target ES2017 --module ESNext --strict --noEmit
node check.mjs
```

Với TypeScript 6 trở lên, thêm `--ignoreConfig` vào lệnh `tsc`.

`Main.ts` import module `cc`, chỉ có kiểu khi chạy trong Cocos Creator, nên `tsc -p tsconfig.json` ngoài editor sẽ báo thiếu `cc`.

## Đồng bộ với H5

Khung dựa trên 64b795e. Upstream gỡ Cocos ở dfe4a84. Giữ riêng thư mục này trên nhánh viet. Khi cập nhật upstream, chạy `node cocos/check.mjs` bằng Node 24 từ gốc repo. Kiểm tra hai trường số `state.stones` và `state.opens` trong game.js trước khi nối dữ liệu. Chỉ chuyển hai giá trị qua toCardView, tuyệt đối không cho client mẫu tự ghi bản lưu. Không phục hồi GameApi, SaveAdapter hay BattleSim cũ. Giữ H5 làm nguồn luật chơi. Để lùi, bỏ phần Cocos, H5 chạy độc lập.
