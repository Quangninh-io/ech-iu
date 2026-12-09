# Hướng dẫn up Google Play: Chiếc Lưỡi Thần Kỳ / Magic Tongue

| Mục | Giá trị |
| --- | --- |
| Tên gói (package name) | `com.mkeyio.echiu` |
| Phiên bản | **1.0.2**, versionCode **5** |
| File tải lên | `android/app/build/outputs/bundle/release/app-release.aab` |
| Khoá ký (upload key) | `/Users/ninh/Documents/mkeyio/keystore/Ech Iu/upload-keystore.jks`, mật khẩu ở `key.properties` cùng thư mục, alias `echiu` |
| SHA-1 của upload key | `AE:3C:00:30:6C:A5:74:D6:F6:CA:FA:D1:F0:33:4D:BC:A4:49:33:AB` |
| Email hỗ trợ | ninhdevelop.io@gmail.com |

> ⚠️ **Quảng cáo:** tài liệu này viết cho bản **có quảng cáo Google AdMob hiện sau mỗi màn**. Bản 1.0.2 vừa build **chưa có quảng cáo**.
> - Nên gắn quảng cáo xong rồi build bản mới (versionCode 6) để up.
> - Nếu vẫn muốn up bản 1.0.2 trước: ở mục 4.2 chọn **"Không có quảng cáo"**, mục 4.6 chọn **"Không dùng mã nhận dạng quảng cáo"**. Khi lên bản có quảng cáo thì đổi lại hai mục đó.

---

## 1. Tạo app trên Play Console

1. Vào https://play.google.com/console → **Tạo ứng dụng**.
2. Điền như sau:
   - Tên ứng dụng: `Magic Tongue: Co-op Frogs`
   - Ngôn ngữ mặc định: **Tiếng Anh (Hoa Kỳ) – en-US**. Bản tiếng Việt thêm ở mục 14.6.
   - Ứng dụng hay trò chơi: **Trò chơi**
   - Miễn phí hay có tính phí: **Miễn phí**
3. Tích các ô cam kết → **Tạo ứng dụng**.

## 2. Tải bản build lên

1. Bên trái chọn **Kiểm thử và phát hành**, rồi chọn kênh:
   - **Tài khoản cá nhân tạo sau 13/11/2023:** Google bắt buộc **thử nghiệm kín** (Closed testing) với **ít nhất 12 người thử trong 14 ngày liên tục** trước khi được lên Production. Vào **Thử nghiệm → Thử nghiệm kín → Tạo bản phát hành**, rồi thêm danh sách email người thử.
   - **Tài khoản tổ chức hoặc tài khoản cũ:** vào thẳng **Production → Tạo bản phát hành mới**.
2. Lần đầu tải lên, Google hỏi về **Play App Signing**. Chọn **Dùng khoá do Google quản lý** (mặc định). Khoá ở trên chỉ là *upload key*; nếu lỡ mất vẫn xin Google đặt lại được.
3. Kéo file `app-release.aab` vào.
4. Tên bản phát hành: `1.0.2 (5)`.
5. Ghi chú phát hành:

```
<en-US>
First release! Play together as two frogs: swallow, spit and swing your way home.
</en-US>
<vi-VN>
Phiên bản đầu tiên! Hai chú ếch lè lưỡi, nuốt, nhổ và đu hoa cùng nhau về nhà.
</vi-VN>
```

6. **Lưu** → **Xem lại bản phát hành** → **Bắt đầu phát hành**. Bản phát hành chỉ được gửi đi xét duyệt sau khi đã điền xong các mục 3 và 4 bên dưới.

## 3. Thiết lập trang thông tin

### Đồ hoạ

| Mục | Kích thước | File |
| --- | --- | --- |
| Biểu tượng ứng dụng | 512 × 512 PNG | `docs/image/logo/logo-512.png` ✅ |
| Hình ảnh nổi bật (banner) | 1024 × 500 | `docs/image/android/banner/` *(chưa làm, bước 10)* |
| Ảnh chụp điện thoại | 2–8 ảnh, xoay ngang | `docs/image/android/capture/` *(chưa làm, bước 8–9)* |

### 14.5 Trang web

- Trang web: **https://quangninh-io.github.io**
- Email: **ninhdevelop.io@gmail.com**

### 14.4 Loại

App được tạo ở dạng **Trò chơi**, nên Play hiện danh sách thể loại của game, không phải danh sách thể loại app trong HUONG_DAN.

→ Chọn **Giải đố (Puzzle)**. Đây là game đi cảnh hai người phải phối hợp để giải từng chướng ngại.

### 14.3 Thẻ (chọn 5)

| Thẻ | Nhóm |
| --- | --- |
| **Trò chơi đi cảnh** | Hành động, Trò chơi đi cảnh |
| **Phiêu lưu giải đố** | Phiêu lưu |
| **Dựa trên kiến thức vật lý** | Giải đố |
| **Câu đố logic** | Giải đố |
| **Phổ thông** | Phổ thông |

Danh sách thẻ game không có thẻ "hợp tác" hay "nhiều người chơi", nên ý "chơi 2 người" được đưa vào tên app và phần mô tả.

## 4. Nội dung ứng dụng (Policy → App content)

### 4.1 Chính sách quyền riêng tư (14.1)

```
https://quangninh-io.github.io/privacy-policy/ech-iu/policy.html
```

Trang hỗ trợ (dùng cho iOS hoặc khi cần): https://quangninh-io.github.io/privacy-policy/ech-iu/support.html

> Link có thể mất vài phút sau khi đẩy lên mới mở được.

### 4.2 Quảng cáo

**Có, ứng dụng có chứa quảng cáo.** Xem lưu ý ở đầu file nếu up bản chưa gắn quảng cáo.

### 4.3 Quyền truy cập ứng dụng

**Có thể truy cập vào mọi chức năng mà không cần quyền truy cập đặc biệt.** Game không cần đăng nhập.

### 4.4 Đối tượng mục tiêu

- Chọn độ tuổi: **13–15, 16–17, 18 trở lên**.
- **Không** chọn dưới 13 tuổi. Chọn nhóm này thì app phải theo chính sách Gia đình (Families) và quảng cáo bị giới hạn.
- "Ứng dụng có thể vô tình thu hút trẻ em không?" → **Không**. Game làm cho các cặp đôi.

### 4.5 Phân loại nội dung (bảng câu hỏi IARC)

- Email: ninhdevelop.io@gmail.com
- Danh mục: **Trò chơi**

| Câu hỏi | Trả lời |
| --- | --- |
| Bạo lực | Không. Ếch chỉ quay về điểm hồi sinh khi chạm gai hoặc nước, không có máu |
| Nỗi sợ / kinh dị | Không |
| Tình dục / khoả thân | Không |
| Ngôn từ thô tục | Không |
| Chất cấm, rượu, thuốc lá | Không |
| Hài hước thô tục | Không |
| Cờ bạc / mô phỏng cờ bạc | Không |
| Người dùng có tương tác hoặc trao đổi nội dung với nhau không? | **Có**. Hai người chơi thấy tên và biểu cảm của nhau |
| Chia sẻ vị trí người dùng với người khác | Không |
| Mua hàng kỹ thuật số | Không |
| Truy cập internet không giới hạn (trình duyệt web) | Không |

Kết quả dự kiến: **Mọi người / PEGI 3**, kèm ghi chú "Người dùng tương tác".

### 4.6 Mã nhận dạng quảng cáo (Advertising ID)

- **Có**, ứng dụng dùng mã nhận dạng quảng cáo (thư viện AdMob tự thêm quyền `AD_ID`).
- Mục đích: **Quảng cáo hoặc tiếp thị**, **Phân tích**, **Chống gian lận, bảo mật và tuân thủ**.

### 4.7 Các mục khác

| Mục | Trả lời |
| --- | --- |
| Ứng dụng chính phủ | Không |
| Tính năng tài chính | Ứng dụng không cung cấp tính năng tài chính |
| Ứng dụng sức khoẻ | Không |
| Ứng dụng tin tức | Không |
| Tư cách người bán | **Có, tư cách người bán của tôi áp dụng cho ứng dụng này** |
| Điều khoản dịch vụ | `https://quangninh-io.github.io/privacy-policy/ech-iu/terms.html` |

## 5. An toàn dữ liệu (14.2)

### 5.1 Câu hỏi chung

| Câu hỏi | Trả lời |
| --- | --- |
| Ứng dụng có thu thập hoặc chia sẻ dữ liệu người dùng không? | **Có** |
| Toàn bộ dữ liệu có được mã hoá khi truyền không? | **Có** (HTTPS/TLS) |
| Ứng dụng cho phép người dùng tạo tài khoản? | **Không**. Chỉ đăng nhập ẩn danh tự động, người dùng không tạo tài khoản |
| Người dùng có thể yêu cầu xoá dữ liệu? | **Có**, qua email ninhdevelop.io@gmail.com |

### 5.2 Ai thu thập dữ liệu gì

| Nguồn | Dữ liệu |
| --- | --- |
| Game (Firebase Realtime Database + Firebase Auth ẩn danh) | Tên người chơi tự đặt, mã người chơi ẩn danh, trạng thái chơi (vị trí, màn, biểu cảm) |
| Firebase Crashlytics | Nhật ký sự cố, thông tin chẩn đoán, mã cài đặt Firebase |
| Google AdMob | Mã quảng cáo, vị trí ước chừng (theo IP), tương tác với quảng cáo, chẩn đoán |

Theo định nghĩa của Google, Firebase là nhà cung cấp dịch vụ xử lý dữ liệu thay mình, nên được tính là **thu thập** chứ không phải **chia sẻ**. AdMob là bên thứ ba dùng dữ liệu cho quảng cáo, nên được tính là **có chia sẻ**.

### 5.3 Các loại dữ liệu cần tích

Mọi loại dưới đây đều trả lời:
- **"Không, dữ liệu không được xử lý nhất thời"**.
- **"Bắt buộc phải thu thập"** (người dùng không tắt được).

Loại nào **không có trong bảng thì để trống**.

| Nhóm | Loại dữ liệu | Thu thập | Chia sẻ | Lý do thu thập | Lý do chia sẻ |
| --- | --- | --- | --- | --- | --- |
| 14.2.1 Vị trí | Vị trí ước chừng | ✅ | ✅ | Quảng cáo hoặc tiếp thị; Phân tích; Chống lừa đảo, bảo mật và tuân thủ | Quảng cáo hoặc tiếp thị; Phân tích; Chống lừa đảo, bảo mật và tuân thủ |
| 14.2.1 Vị trí | Vị trí chính xác | ❌ | ❌ | | |
| 14.2.2 Thông tin cá nhân | **Tên** (tên người chơi tự đặt) | ✅ | ❌ | Chức năng của ứng dụng | |
| 14.2.2 Thông tin cá nhân | **Mã nhận dạng người dùng** (mã ẩn danh Firebase) | ✅ | ❌ | Chức năng của ứng dụng; Chống lừa đảo, bảo mật và tuân thủ | |
| 14.2.2 Thông tin cá nhân | Email, địa chỉ, SĐT, các mục còn lại | ❌ | ❌ | | |
| 14.2.3 Tài chính | Tất cả | ❌ | ❌ | | |
| 14.2.4 Sức khoẻ và thể dục | Tất cả | ❌ | ❌ | | |
| 14.2.5 Thông báo | Tất cả | ❌ | ❌ | Biểu cảm là emoji có sẵn, không phải tin nhắn | |
| 14.2.6 Ảnh và video | Tất cả | ❌ | ❌ | | |
| 14.2.7 Tệp âm thanh | Tất cả | ❌ | ❌ | | |
| 14.2.8 Tệp và tài liệu | Tất cả | ❌ | ❌ | | |
| 14.2.9 Lịch | Tất cả | ❌ | ❌ | | |
| 14.2.10 Danh bạ | Tất cả | ❌ | ❌ | | |
| 14.2.11 Hoạt động trong ứng dụng | **Tương tác với ứng dụng** | ✅ | ✅ | Chức năng của ứng dụng; Quảng cáo hoặc tiếp thị; Phân tích | Quảng cáo hoặc tiếp thị; Phân tích |
| 14.2.11 Hoạt động trong ứng dụng | Nhật ký tìm kiếm, ứng dụng đã cài, nội dung khác do người dùng tạo, thao tác khác | ❌ | ❌ | | |
| 14.2.12 Hoạt động duyệt web | Nhật ký duyệt web | ❌ | ❌ | | |
| 14.2.13 Thông tin và hiệu suất | **Nhật ký sự cố** | ✅ | ✅ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ |
| 14.2.13 Thông tin và hiệu suất | **Thông tin chẩn đoán** | ✅ | ✅ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ |
| 14.2.13 Thông tin và hiệu suất | **Dữ liệu khác về hiệu suất** | ✅ | ✅ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ |
| 14.2.14 Mã nhận dạng | **Mã nhận dạng thiết bị hoặc mã nhận dạng khác** | ✅ | ✅ | Phân tích; Quảng cáo hoặc tiếp thị; Chống lừa đảo, bảo mật và tuân thủ | Quảng cáo hoặc tiếp thị; Phân tích; Chống lừa đảo, bảo mật và tuân thủ |

> **Nếu up bản chưa có quảng cáo:**
> - Bỏ tích *Vị trí ước chừng* và *Dữ liệu khác về hiệu suất*.
> - Các mục còn lại đổi thành **không chia sẻ**.
> - Bỏ lý do *Quảng cáo hoặc tiếp thị* ở mọi mục.

## 6. Trang thông tin trên Cửa hàng Play (14.6)

Vào **Phát triển → Trang thông tin chính trên Cửa hàng**. Điền bản **en-US** trước, rồi bấm **Quản lý bản dịch → Thêm bản dịch của riêng bạn → Tiếng Việt (vi-VN)** và dán bản tiếng Việt.

### 🇺🇸 English (en-US), mặc định

**App name** (25/30)
```
Magic Tongue: Co-op Frogs
```

**Short description** (77/80)
```
2-player co-op: tongue, swallow & spit each other across rivers to get home 🐸
```

**Full description**
```
Magic Tongue is a cute co-op platformer made for two — best played with your partner, your best friend or anyone you love. Each of you controls a little frog, and neither of you can reach home alone.

🐸 A TONGUE FOR EVERYTHING
• Swallow your partner, then spit them across a wide river or up a tall wall
• Pull each other up with your tongue
• Stick your tongue on a flower and swing over the thorns
• Stand on each other's heads to reach high ledges
• Hold a wooden button so your partner can pass the gate or cross the bridge

💞 PLAY TOGETHER, ANYWHERE
• Create a room and send the 4-letter code or a link to your partner
• Your partner can join from the app or straight from a web browser, no install needed
• Send emotes ❤️ 😘 😆 😤 🆘 while you play

🌿 FIVE HANDMADE LEVELS
Getting Started → Spit Across the River → Flower Swing → Thorn Cave → Home Sweet Home. Share 5 lives per level, collect flies, reach checkpoints and make it home together.

✨ AND MORE
• 4 cute characters to choose from
• Classic and Christmas themes
• Simple touch controls, made for phones held sideways
• English and Vietnamese

Grab your favorite person, stick out your tongue and hop home together! 💚
```

### 🇻🇳 Tiếng Việt (vi-VN)

**Tên ứng dụng** (27/30)
```
Chiếc Lưỡi Thần Kỳ: Ếch Đôi
```

**Mô tả ngắn** (76/80)
```
Game 2 người: lè lưỡi, nuốt rồi nhổ nhau qua sông, vượt bãi gai để về nhà! 🐸
```

**Mô tả đầy đủ**
```
Chiếc Lưỡi Thần Kỳ là game đi cảnh dễ thương dành cho hai người, chơi cùng người yêu, bạn thân hay bất kỳ ai bạn thương. Mỗi người điều khiển một chú ếch, và không ai về được tới nhà nếu thiếu người kia.

🐸 CÁI LƯỠI LÀM ĐƯỢC MỌI THỨ
• Nuốt người ấy vào miệng rồi nhổ qua sông rộng hay lên tường cao
• Lè lưỡi kéo nhau lên chỗ cao
• Lè lưỡi vào bông hoa để đu qua bãi gai
• Đứng lên đầu nhau để với tới bục cao
• Giữ nút gỗ để mở cổng, bắc cầu cho người ấy đi qua

💞 CHƠI CÙNG NHAU Ở BẤT CỨ ĐÂU
• Tạo phòng rồi gửi mã 4 ký tự hoặc đường link cho người ấy
• Người ấy vào chơi bằng app hoặc ngay trên trình duyệt web, không cần cài đặt
• Gửi biểu cảm ❤️ 😘 😆 😤 🆘 trong lúc chơi

🌿 5 MÀN CHƠI
Làm quen → Nhổ qua sông → Đu hoa → Hang gai → Về nhà. Hai bạn dùng chung 5 mạng mỗi màn, ăn ruồi, chạm điểm hồi sinh và cùng nhau về tới nhà.

✨ VÀ CÒN NỮA
• 4 nhân vật dễ thương để chọn
• Giao diện Thường và Giáng sinh
• Điều khiển cảm ứng đơn giản, chơi trên điện thoại xoay ngang
• Tiếng Việt và tiếng Anh

Rủ người thương, lè lưỡi ra và cùng nhau nhảy về nhà nào! 💚
```

## 7. Gửi xét duyệt

1. Vào **Bảng điều khiển** và kiểm tra mọi mục trong *Thiết lập ứng dụng* đã có dấu ✅.
2. Vào **Tổng quan về bản phát hành → Gửi thay đổi để xem xét**.
3. Lần đầu Google thường xét duyệt mất **từ vài ngày đến 1–2 tuần**.

## 8. Khi gắn quảng cáo AdMob

- Gửi tôi **App ID AdMob Android** và **ID quảng cáo xen kẽ (interstitial)**. Nếu có thêm loại khác (banner, native, mở app, có thưởng) thì gửi luôn ID từng loại.
- Tạo file **app-ads.txt** ở `https://quangninh-io.github.io/app-ads.txt`, lấy nội dung trong AdMob → Ứng dụng → app-ads.txt. AdMob cần file này để xác minh app.
- Ở người dùng EU/UK phải hỏi đồng ý trước khi hiện quảng cáo cá nhân hoá. Tôi sẽ gắn sẵn bảng hỏi UMP của Google; bạn cần bật **Quyền riêng tư & thông báo → GDPR** trong AdMob.

## 9. Lần cập nhật sau

1. Sửa code → tăng `versionCode` (bắt buộc) và `versionName` trong `android/app/build.gradle`.
2. Build:
   ```bash
   npm run build && npx cap sync android
   cd android && ./gradlew bundleRelease
   ```
3. Play Console → Production → **Tạo bản phát hành mới** → tải file `.aab` mới lên → ghi chú phát hành → gửi xét duyệt.
