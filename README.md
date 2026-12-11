# Ếch Iu 🐸💗🐸

Game platformer co-op cho 2 người (dành cho các cặp đôi), có app iOS/Android (Capacitor, id `com.mkeyio.echiu`) và bản web, đồng bộ bằng Firebase Realtime Database. Người dùng app và người dùng web chơi chung phòng được.

- Mỗi người điều khiển một chú ếch (art lấy từ file Figma).
- **Lè lưỡi** để nuốt người ấy vào miệng, rồi **nhổ** người ấy lên tường cao / qua sông.
- Lè lưỡi vào **bông hoa** để đu qua bãi gai.
- **Đứng lên đầu nhau** để với tới chỗ cao, **giữ nút** để mở cổng / bắc cầu cho nhau.
- 10 màn theo 10 giai đoạn tình yêu: Làm quen → Thân thiết → Tán tỉnh → Mập mờ → Mới yêu → Cãi nhau → Thấu hiểu → Làm lành → Đồng hành → Về nhà.
- Kẻ phá đám Tiểu Tam Ong (phi kim), Tiểu Tam Bướm (phấn đảo phím), Rắn Điện (Boss từ màn 3, màn 8 có 3 con, màn 9 Rắn 3 đầu, Final Boss 5 đầu ở màn 10).
- Kỹ năng: Ếch Nam bắn Lưỡi Đạn Nặng và nuốt–nhổ ngược đạn; Ếch Nữ lưỡi dài và Khiên Bông Sen; Combo Đạn Tình Yêu.
- Vật phẩm: Bọ Cánh Cứng, Bong Bóng Khí, Đom Đóm Cách Điện. Chi tiết ở `MO_TA.md`.
- Ăn ruồi, điểm hồi sinh, biểu cảm (❤️ 😘 😆 😤 🆘), hiển thị ping.

## Điều khiển

| Điện thoại (xoay ngang) | Máy tính |
| --- | --- |
| ◀ ▶ bên trái để đi | ← → hoặc A D |
| NHẢY (giữ lâu nhảy cao, chạm nhanh nhảy thấp) | Space / W / ↑ |
| LƯỠI: chạm để bắn thẳng / nhổ chéo lên, **giữ và kéo** để ngắm | Giữ chuột trái để ngắm, thả ra để bắn; J để bắn thẳng |
| Khi đang trong miệng người ấy: NHẢY để thoát | |
| KHIÊN (Ếch Nữ) | E |

## App iOS / Android (Capacitor)

Mã game nằm ở `src/`; `ios/` và `android/` là vỏ app native. Mỗi khi sửa game:

```bash
npm run build && npx cap sync      # build web rồi chép vào 2 app
```

### Android (Google Play)

- Chạy thử: `npx cap open android` → Run trong Android Studio, hoặc `cd android && ./gradlew installDebug`.
- Bản phát hành (ký bằng khoá `/Users/ninh/Documents/mkeyio/keystore/Ech Iu/upload-keystore.jks`, mật khẩu trong `key.properties` cùng thư mục; build đọc qua `android/keystore.properties`):

```bash
cd android && ./gradlew bundleRelease
# → android/app/build/outputs/bundle/release/app-release.aab  (tải lên Play Console)
```

- **Sao lưu `keys/` và `android/keystore.properties`** ra chỗ an toàn (không đưa lên git). Đây là *upload key*; bật Play App Signing (mặc định) thì nếu lỡ mất vẫn xin Google đặt lại được.
- Lần sau phát hành: tăng `versionCode` (và `versionName`) trong `android/app/build.gradle`.

### iOS (App Store)

- `npx cap open ios` → Xcode. Team đã đặt sẵn `YB7A63H9Q7`, ký tự động.
- Nếu Xcode báo *"iOS 26.x is not installed"*: ghép SDK với runtime giả lập đang có thay vì tải gói 10 GB, vd `xcrun simctl runtime match set iphoneos26.4 23F77` (xem mã runtime bằng `xcrun simctl list runtimes`).
- Đừng xoá `LaunchScreen.storyboard`: plugin SplashScreen cần nó, thiếu là app crash khi mở.
- Chạy thử: chọn simulator / iPhone → Run.
- Phát hành: chọn **Any iOS Device** → **Product → Archive** → **Distribute App → App Store Connect**. Trước đó tạo app `com.mkeyio.echiu` trên App Store Connect.
- Lần sau: tăng **Version** / **Build** ở tab General của target App.

### Lưu ý app

- Chỉ chạy màn hình ngang, ẩn thanh trạng thái, giữ màn hình sáng khi chơi.
- Nút Back Android: đóng menu → mở menu tạm dừng → rời phòng → thoát app.
- Nút "Gửi link" trong app mở bảng chia sẻ của hệ điều hành; link trỏ về bản web `https://echgame-2e791.web.app/?room=MÃ` nên **cần deploy bản web** (mục dưới) để người chưa cài app vẫn vào được.
- Icon/splash gốc ở `assets/`; sửa xong chạy `npx @capacitor/assets generate --iconBackgroundColor '#FBEBD8' --splashBackgroundColor '#FBEBD8'`.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

Chưa có Firebase thì game chạy ở **chế độ thử**: mở 2 tab cùng trình duyệt (vd `http://localhost:5173`), 1 tab tạo phòng, tab kia nhập mã để vào.

## Kết nối Firebase

1. Vào https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable**.
3. **Build → Realtime Database → Create database** (nên chọn vùng `asia-southeast1` cho người chơi ở Việt Nam) → bắt đầu ở *locked mode*.
4. **Project settings → General → Your apps → Web (</>)** → đăng ký app → chép các giá trị `firebaseConfig`.
5. Sao chép `.env.example` thành `.env.local` rồi điền giá trị (nhớ có `VITE_FIREBASE_DATABASE_URL`).
6. Đưa luật bảo mật và web lên Firebase Hosting:

```bash
npm run build
npx firebase-tools login
npx firebase-tools use --add          # chọn project vừa tạo
npx firebase-tools deploy             # deploy database.rules.json + thư mục dist
```

Sau khi deploy, gửi link cho người ấy. Trên điện thoại có thể chọn **Thêm vào màn hình chính** để mở như app toàn màn hình.

### Thống kê người chơi

Mỗi máy tự ghi vào nhánh `stats/` của Realtime Database (`src/net/stats.ts`): mỗi người chơi (uid ẩn danh) có nền tảng, phiên bản, lần đầu / gần nhất, màn cao nhất đã vào / đã qua; mỗi màn có số lượt vào / qua / hết mạng; và danh sách ai chơi mỗi ngày. App chỉ được ghi phần của mình, không ai đọc được (luật trong `database.rules.json`, nhớ deploy `--only database`).

Xem báo cáo (cần `firebase login`): `npm run stats`. Hoặc xem dữ liệu thô ở Firebase Console → Realtime Database → `stats`.

## Cấu trúc

```
src/
  main.ts            luồng màn hình: trang chủ → sảnh chờ → chơi
  style.css          giao diện
  assets/            sprite ếch tách từ Figma
  net/
    store.ts         interface lưu trữ đồng bộ (+ đọc cấu hình .env)
    firebaseStore.ts bản Firebase (đăng nhập ẩn danh + Realtime Database)
    localStore.ts    bản thử nghiệm giữa 2 tab (BroadcastChannel)
    room.ts          phòng 2 người, trạng thái, sự kiện (nuốt, nhổ, ruồi...)
  game/
    game.ts          vật lý, lưỡi, nuốt/nhổ, đồng bộ, camera, vẽ
    levels.ts        bản đồ 10 màn (sinh bằng scripts/genlevels.py)
    foes.ts          Ong, Bướm, Rắn Điện, đạn (chủ phòng tính AI)
    drawFoes.ts      vẽ kẻ địch, đạn, vật phẩm
    level.ts         đọc bản đồ
    draw.ts, tiles.ts đồ hoạ môi trường
    input.ts         cảm ứng + bàn phím/chuột
    audio.ts         âm thanh tổng hợp (không cần file)
    remote.ts        nội suy vị trí người ấy cho mượt
```

### Mạng hoạt động thế nào

Mỗi máy tự mô phỏng ếch của mình và gửi vị trí ~15 lần/giây lên `rooms/{mã}/state/{0|1}`; máy kia nội suy để hiển thị mượt. Các tương tác (nuốt, nhổ, thoát, ăn ruồi, checkpoint, biểu cảm) đi qua hàng đợi sự kiện `rooms/{mã}/ev/{0|1}`. Chủ phòng quyết định khi nào qua màn.

### Thêm màn mới

Sửa `scripts/genlevels.py` rồi chạy `python3 scripts/genlevels.py src/game/levels.ts`. Ký hiệu bản đồ ghi ở đầu `levels.ts`. Mỗi ô 32px; nhảy cao ~2,5 ô, đứng lên đầu nhau ~3 ô, nhổ lên ~4 ô, lưỡi dài ~5 ô, nhổ xa ~9 ô.

Ảnh Ong/Bướm: sửa `cotruye/bee_1.svg`, `cotruye/butterfly.svg` rồi chạy `python3 scripts/splitfoes.py` (tách thành lớp thân/cánh/kim/phấn trong `src/assets/foe/`). Nhạc nền: `src/assets/music/bgm.m4a` (phát lặp, tắt cùng nút âm thanh).
