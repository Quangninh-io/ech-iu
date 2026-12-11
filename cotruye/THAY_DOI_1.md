# Tổng hợp các thay đổi đã thực hiện (`ech-iu` / Chiếc Lưỡi Thần Kỳ)

- **Ngày cập nhật:** `2026-12-11`
- **Project:** `ech-iu-main` (`com.mkeyio.echiu`)

---

## Bảng tổng hợp các file đã thêm / sửa / xoá

| Hạng mục | Đường dẫn | Trạng thái | Mô tả ngắn |
|---|---|---|---|
| Sprite ếch hồng | `ech-iu-main/src/assets/frog-pink.svg`, `frog-pink-open.svg` *(và bản gốc trong `image]/`)* | Thêm mới | Vẽ lại từ `frog-beige` sang màu hồng sakura pastel, mắt to long lanh, má hồng, bụng be kem, mồm chu dễ thương |
| Sprite ếch be cũ | `ech-iu-main/src/assets/frog-beige.svg`, `frog-beige-open.svg` | Đã xoá khỏi `src/assets/` | Thay thế hoàn toàn bằng `frog-pink.svg` và `frog-pink-open.svg` |
| Sprite ếch xanh | `ech-iu-main/src/assets/frog-green.svg`, `frog-green-open.svg` *(và trong `image]/`)* | Cập nhật | Màu xanh lá cây đậm hơn, mắt to hơn, bụng be kem, đổi mồm thành cười mỉm |
| Sprite cà chua trai | `ech-iu-main/src/assets/round-boy.svg`, `round-boy-open.svg` *(và trong `image]/`)* | Cập nhật | Vẽ lại thành quả cà chua đỏ có đài lá & cuống xanh, lông mày đậm hơn, mắt đường chỉ ngang, môi cười mỉm |
| Sprite cà chua gái | `ech-iu-main/src/assets/round-girl.svg`, `round-girl-open.svg` *(và trong `image]/`)* | Cập nhật | Vẽ lại thành quả cà chua đỏ có đài lá xanh & nơ hồng, giữ mắt to long lanh có lông mi và mồm chu dễ thương |
| Nạp sprite game | `ech-iu-main/src/game/sprites.ts` | Đã sửa | Đổi import `beigeUrl` / `beigeOpenUrl` (`frog-beige*.svg`) sang `pinkUrl` / `pinkOpenUrl` (`frog-pink*.svg`) |
| Cấu hình nhân vật | `ech-iu-main/src/game/constants.ts` | Đã sửa | Cập nhật `SKINS`: ID `pink`, tên hiển thị (`Ếch hồng`, `Cà chua trai`, `Cà chua gái`) và bảng màu `color` / `dark` |
| Giao diện hướng dẫn | `ech-iu-main/src/main.ts` | Đã sửa | Cập nhật tên các nhân vật trong bảng hướng dẫn tiếng Việt & tiếng Anh |
| Cấu hình Android SDK | `ech-iu-main/android/local.properties` | Thêm mới | Trỏ `sdk.dir=/Users/thuymomo/Library/Android/sdk` |
| File cài đặt Android | `ech-iu-main/android/app/build/outputs/apk/debug/app-debug.apk` | Đã build | Bản debug APK (`~24 MB`) đã cài và chạy trên Samsung SM_S928B |
| Video highlight 30s | `image]/MagicTongue_Highlight_30s.mp4` | Thêm mới | Video ghép 2 clip gốc khung ngang `1920 × 886`, `60 fps`, đúng `30.000s`, giữ nhạc game gốc |
| Script build iOS | `ech-iu-main/scripts/build-ios.sh` | Thêm mới | Tự động build web, `cap sync ios`, build Xcode (Debug cài lên iPhone hoặc `--archive` tạo `.xcarchive`) |
| Project iOS (Capacitor) | `ech-iu-main/ios/` | Đã đồng bộ | Cập nhật `ios/App/App/public/`, `capacitor.config.json`, 8 plugin SwiftPM và sửa symlink `CapacitorFirebaseCrashlytics` |
| Sprite Rắn 5 Đầu | `ech-iu-main/src/assets/foe/snake5.svg`, `snake5-zap.svg` | Thêm mới | Vẽ boss Rắn Điện 5 Đầu (bản thường & bản tụ điện) đồng bộ nét vẽ với `snake3` |
| Boss màn 8–10 | `scripts/genlevels.py`, `src/game/levels.ts`, `foes.ts`, `drawFoes.ts`, `game.ts`, `main.ts`, `sprites.ts` | Đã sửa | Màn 8: 3 Rắn riêng biệt (`count: 3`); Màn 9: Rắn 3 đầu; Màn 10: Rắn 5 đầu; cả 3 màn đều lướt/lặn bất ngờ và vươn cao/thu nhỏ trước khi bắn điện |

---

## 1. Cập nhật mã nguồn (`ech-iu-main/src/`)

### `src/game/sprites.ts`
- Thay import `frog-beige.svg` / `frog-beige-open.svg` (`beigeUrl`, `beigeOpenUrl`) thành `frog-pink.svg` / `frog-pink-open.svg` (`pinkUrl`, `pinkOpenUrl`).
- Cập nhật tương ứng trong `loadSprites()`, `SKIN_URLS` và `SKIN_OPEN_URLS`:

```ts
import greenUrl from '../assets/frog-green.svg';
import pinkUrl from '../assets/frog-pink.svg';
import greenOpenUrl from '../assets/frog-green-open.svg';
import pinkOpenUrl from '../assets/frog-pink-open.svg';
```

### `src/game/constants.ts` (dòng 64–69)
Cập nhật `SKINS` (tên tiếng Việt/Anh, màu đại diện `color`, màu viền bảng tên `dark` và `id: 'pink'`):

```ts
// Trước:
export const SKINS = [
  { id: 'green', name: 'Ếch xanh', en: 'Green Frog', color: '#C5D6A7', dark: '#7FA05A', mouth: { x: 4, y: -20 }, male: true },
  { id: 'beige', name: 'Ếch be', en: 'Beige Frog', color: '#E1D4BD', dark: '#B39E78', mouth: { x: 4, y: -20 }, male: false },
  { id: 'round-boy', name: 'Tròn trai', en: 'Round Boy', color: '#7F9682', dark: '#56695A', mouth: { x: 2, y: -13 }, male: true },
  { id: 'round-girl', name: 'Tròn gái', en: 'Round Girl', color: '#86AD7F', dark: '#E07FA6', mouth: { x: 2, y: -13 }, male: false },
];

// Sau:
export const SKINS = [
  { id: 'green', name: 'Ếch xanh', en: 'Green Frog', color: '#5CB85C', dark: '#3E8E41', mouth: { x: 4, y: -20 }, male: true },
  { id: 'pink', name: 'Ếch hồng', en: 'Pink Frog', color: '#FBB4CD', dark: '#E06D97', mouth: { x: 4, y: -20 }, male: false },
  { id: 'round-boy', name: 'Cà chua trai', en: 'Tomato Boy', color: '#E53E32', dark: '#BA251E', mouth: { x: 2, y: -13 }, male: true },
  { id: 'round-girl', name: 'Cà chua gái', en: 'Tomato Girl', color: '#EE4B3E', dark: '#E05688', mouth: { x: 2, y: -13 }, male: false },
];
```

### `src/main.ts` (dòng 864 & 873)
Cập nhật tên nhân vật trong bảng hướng dẫn **Nam & Nữ / Boy & Girl**:
- Tiếng Việt: `Ếch xanh · Tròn trai` → `Ếch xanh · Cà chua trai`; `Ếch be · Tròn gái` → `Ếch hồng · Cà chua gái`.
- Tiếng Anh: `Green Frog · Round Boy` → `Green Frog · Tomato Boy`; `Beige Frog · Round Girl` → `Pink Frog · Tomato Girl`.

---

## 2. Cập nhật bộ 4 nhân vật SVG (`src/assets/` & `image]/`)

1. **Ếch hồng (`frog-pink.svg`, `frog-pink-open.svg` — thay thế `frog-beige*.svg`):**
   - Thân hồng sakura pastel chuyển sắc (`#FFD3E3` → `#FBB4CD` → `#F398B8`), má hồng (`#F06292`).
   - Khoảng bụng màu be kem ấm (`#FFF8EA` → `#F4E5C8` → `#E5D0AC`) cắt gọn trong đường viền thân ở cả bản ngậm miệng và há miệng.
   - Đôi mắt to long lanh có chuyển sắc tím đậm ở đáy mắt, viền sáng lưỡi liềm bên dưới, 3 điểm bắt sáng trắng và ngôi sao lấp lánh 4 cánh.
   - Mồm sửa thành dáng **chu môi dễ thương** (hình số `3` hướng sang phải, tô hồng môi và chấm bóng nhỏ) trên `frog-pink.svg`.

2. **Ếch xanh (`frog-green.svg`, `frog-green-open.svg`):**
   - Chuyển sang màu xanh lá cây đậm và tươi hơn (`#8FD175` → `#5CB85C` → `#3E8E41`), loại bỏ các mảng be cũ.
   - Thêm khoảng bụng màu be kem ấm (`#FFF8EA` → `#F4E5C8` → `#E5D0AC`) ở cả bản ngậm miệng và há miệng.
   - Phóng to đôi mắt với chuyển sắc xanh rừng tối, viền sáng dưới đáy mắt và 2 đốm bắt sáng trắng.
   - Sửa nét mặt mếu cũ trên `frog-green.svg` thành **mồm cười mỉm** cong nhẹ, kèm má hồng ấm (`#FF8A80`).

3. **Cà chua trai (`round-boy.svg`, `round-boy-open.svg`):**
   - Vẽ lại từ dáng trứng sang hình tượng **quả cà chua đỏ** (`#FF705E` → `#E53E32` → `#BA251E`) có điểm sáng bóng, đài lá xanh (`#58B957`) và cuống cong (`#4CA64B`).
   - Sửa biểu cảm: **lông mày đậm hơn**, **mắt đường chỉ ngang** và **môi cười mỉm** trên `round-boy.svg` (giữ bản há miệng đồng bộ ở `round-boy-open.svg`).

4. **Cà chua gái (`round-girl.svg`, `round-girl-open.svg`):**
   - Vẽ lại sang hình tượng **quả cà chua đỏ** (`#FF7B6B` → `#EE4B3E` → `#C92E26`) có đài lá xanh, cuống cong nghiêng trái và nơ hồng (`#FF9EC4` / `#F06292`) bên vai phải.
   - Giữ nguyên biểu cảm **mắt to long lanh có lông mi**, má hồng và **mồm chu dễ thương** trên `round-girl.svg` (cùng bản há miệng đồng bộ ở `round-girl-open.svg`).

---

## 3. Video highlight đã xuất (`image]/MagicTongue_Highlight_30s.mp4`)

- Ghép từ 2 clip gốc `ScreenRecording_12-10-2026 17-29-01_1.MP4` và `ScreenRecording_12-10-2026 18.MP4`.
- **Thông số:** Khung ngang `1920 × 886`, `60 fps` (H.264, `~51.3 MB`), thời lượng chính xác `30.000s`.
- **Nội dung:** 9 đoạn cao trào (đu hoa, phối hợp qua vực gai màn 4 & màn 6, đánh hạ Rắn Điện màn 4 & boss giáp điện màn 6, kết thúc ở màn hình chiến thắng **Qua màn 6! Ruồi: 63/64**).
- **Âm thanh:** Giữ nguyên nhạc game gốc (`~125.8 kbps`) lấy từ đoạn cao trào `160s–190s` của clip `18.MP4` (vì clip `17-29-01_1.MP4` bị mất tiếng hoàn toàn), kèm fade-in `0.25s` và fade-out `0.8s`.

---

## 4. Môi trường build & triển khai Android

### Công cụ đã cài đặt (user-space, không cần `sudo`)
- **Node.js:** `v24.24.0` (`npm 10.9.9`) tại `/Users/thuymomo/.local/tools/node`
- **Java JDK:** Temurin `21.0.13.1` tại `/Users/thuymomo/.local/tools/jdk-21/Contents/Home`
- **Android SDK:** `/Users/thuymomo/Library/Android/sdk` (`cmdline-tools/latest`, `platform-tools`, `platforms;android-37.0`, `build-tools;37.0.0`, `build-tools;36.0.0`)

### Trạng thái chạy trên điện thoại
- Đã build web (`npm run build`), đồng bộ Capacitor (`npx cap sync android`), build APK (`./gradlew assembleDebug`), gỡ bản `com.mkeyio.echiu` ký khoá cũ trên điện thoại, cài `app-debug.apk` và khởi chạy `com.mkeyio.echiu/.MainActivity` trên **Samsung SM_S928B** (`R5CWC1JC4MX`).

### Lệnh nhanh để build & cài lại những lần sau
```bash
export JAVA_HOME="/Users/thuymomo/.local/tools/jdk-21/Contents/Home"
export ANDROID_HOME="/Users/thuymomo/Library/Android/sdk"
export PATH="/Users/thuymomo/.local/tools/node/bin:$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

cd /Users/thuymomo/Documents/gmae/ech-iu-main
npm run build && npx cap sync android
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.mkeyio.echiu/.MainActivity
```

---

## 5. Cập nhật giao diện hướng dẫn trong game (phông trong suốt, text ngắn gọn, nút mẫu)

- **`src/style.css`:**
  - Chuyển nền khung gợi ý (`.tip`, `.tip.belly`, `.tip.coach`), khung mẹo lần đầu (`.tutor`), và bảng hướng dẫn (`.overlay.guide-overlay`, `.card.guide-card`, `.g-table`) sang **phông trong suốt kèm làm mờ nền** (`rgba(..., 0.52–0.66)` + `backdrop-filter: blur(...)`) để nhìn rõ nhân vật và cảnh game phía sau.
  - Thêm style cho **nút mẫu inline** (`.kbtn` `.k-move`/`.k-jump`/`.k-tongue`/`.k-spit`/`.k-skill`/`.k-shoot`), **nút tròn mẫu nhấp nháy trong mẹo lần đầu** (`.tut-sample`), và **thanh nút điều khiển mẫu** (`.g-demo-bar`) trong mục Điều khiển.
- **`src/i18n.ts`:**
  - Bổ sung từ điển `VI_SHORT` và rút gọn toàn bộ gợi ý biển chỉ dẫn (cả tiếng Việt và tiếng Anh) xuống 1 dòng súc tích gắn token nút mẫu (`[MOVE]`, `[JUMP]`, `[TONGUE]`, `[SPIT]`, `[SHIELD]`, `[SHOOT]`).
- **`src/game/game.ts`:**
  - Rút gọn toàn bộ 18 mẹo lần đầu gặp (`tutText`), gợi ý đánh Rắn/Giáp Điện (`coachBoss`) và thông báo trạng thái (`belly`) sang dạng ngắn gọn kèm token nút mẫu.
- **`src/main.ts`:**
  - Thêm `formatHintHtml()` chuyển các token nút thành chip nút mẫu có màu sắc & icon giống nút thật trong game, hiển thị thêm nút tròn mẫu bên trái hộp mẹo lần đầu (`#tutor-sample`), thêm thanh 6 nút mẫu trực quan (`.g-demo-bar`) và rút gọn nội dung 5 tab hướng dẫn chơi.
- **Triển khai:** Đã build lại web (`npm run build`), đồng bộ Capacitor, biên dịch `app-debug.apk`, cài đè và khởi chạy lại trên **Samsung SM_S928B** (`R5CWC1JC4MX`).

---

## 6. Đồng bộ & chuẩn bị build iOS

- **Đồng bộ Capacitor iOS (`npx cap sync ios`):**
  - Đã chép bản build web mới nhất (`dist/`) vào `ios/App/App/public/` và cập nhật `ios/App/App/capacitor.config.json`.
  - Đã cập nhật `ios/App/CapApp-SPM/Package.swift` (8 plugin) và sửa symlink `CapacitorFirebaseCrashlytics` trỏ đúng vào `node_modules/@capacitor-firebase/crashlytics`.
- **Script tự động (`scripts/build-ios.sh`):**
  - Tự động chạy `npm run build && npx cap sync ios`, kiểm tra iPhone qua `xcrun devicectl`, biên dịch `App.xcodeproj` và cài chạy thẳng `com.mkeyio.echiu` lên iPhone (hỗ trợ thêm cờ `--archive` để tạo `ios/build/App.xcarchive` và biến môi trường `TEAM_ID=...`).
- **Điều kiện còn thiếu trên máy hiện tại:**
  - Chưa cài `Xcode.app` (máy mới chỉ có Command Line Tools tại `/Library/Developer/CommandLineTools`, thiếu `xcodebuild` và `iphoneos` SDK) và chưa có chứng chỉ ký Apple ID trong Keychain. Sau khi cài xong Xcode từ Mac App Store và đăng nhập Apple ID, chạy `./scripts/build-ios.sh` để build và cài lên iPhone.

---

## 7. Nâng cấp Boss từ màn 8 trở đi

- **Màn 8 (*Làm lành*):**
  - Sửa boss thành **3 con Rắn Điện riêng biệt** (`count: 3`, mỗi con `12` máu — tổng `36` máu) xuất hiện tại 3 vị trí trong phòng Rắn (`[702, 727]`), hoạt động và giữ khoảng cách độc lập; hàng rào điện chỉ tắt khi hạ hết cả 3 con.
- **Màn 9 (*Đồng hành*):**
  - Nâng cấp tạo hình và hitbox lên **Rắn Điện 3 Đầu** (`tier: 7`, sprite `SNAKE3`, `38` máu).
- **Màn 10 (*Về nhà* — Final Boss):**
  - Thêm bộ sprite mới `src/assets/foe/snake5.svg` và `src/assets/foe/snake5-zap.svg` cho **Rắn Điện 5 Đầu** (`tier: 8`, `50` máu, 3 pha), cập nhật quầng tụ điện cho cả 5 đầu và tia quạt 5 hướng.
- **Hành vi chung của Boss màn 8–10:**
  - Tự di chuyển bất ngờ trong phòng (tăng tốc lướt đổi hướng bất thình lình hoặc lặn xuống trồi lên vị trí mới, kể cả Final Boss màn 10).
  - Chủ động **vươn dài cổ** (bắn tia cao / quạt chéo từ trên cao) hoặc **thu ngắn người** (phóng tia sát đất) ngay lúc tụ điện trước khi bắn.
- **Build & đồng bộ:**
  - Đã `npm run build`, `npx cap sync` (cập nhật cả Android & iOS), biên dịch `app-debug.apk` và cài chạy lại trên **Samsung SM_S928B** (`R5CWC1JC4MX`).
