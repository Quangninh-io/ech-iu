# Hướng dẫn up App Store: Chiếc Lưỡi Thần Kỳ / Magic Tongue

| Mục | Giá trị |
| --- | --- |
| Bundle ID | `com.mkeyio.echiu` |
| Team ID | `YB7A63H9Q7` (Xcode ký tự động) |
| Phiên bản | **1.1.0**, build **14** (giống Android: versionName 1.1.0, versionCode 14) |
| Thiết bị | **Chỉ iPhone** (`TARGETED_DEVICE_FAMILY = 1`), xoay ngang, iOS 16 trở lên. Không cần ảnh iPad |
| SKU (tự đặt, không hiện ra ngoài) | `echiu-ios` |
| AdMob App ID iOS | `ca-app-pub-8815134751595743~9520515682` (đã gắn trong `Info.plist`) |
| Email hỗ trợ | ninhdevelop.io@gmail.com |
| Link web cho người duyệt chơi cùng | https://echgame-2e791.web.app |

> ⚠️ Bản này **có quảng cáo AdMob**, nhưng chỉ ở màn hình **Hết mạng**: quảng cáo nhận thưởng để hồi mạng, và quảng cáo xen kẽ khi chơi lại / về sảnh. Không có quảng cáo lúc đang chơi.
> App **không hỏi quyền theo dõi (ATT)** nên không lấy được mã IDFA. Vì vậy ở mục 4 khai **"Không theo dõi" (No tracking)**. Nếu sau này thêm bảng hỏi ATT thì phải sửa lại mục 4.

---

## 1. Tạo app trên App Store Connect

1. Vào https://appstoreconnect.apple.com → **Apps** → nút **＋** → **New App**.
2. Điền như sau:
   - Platforms: **iOS**
   - Name: `Magic Tongue: Co-op Frogs`. Nếu báo trùng tên thì thử `Magic Tongue: Frog Duo`.
   - Primary Language: **English (U.S.)**. Bản tiếng Việt thêm ở mục 6.
   - Bundle ID: chọn **com.mkeyio.echiu**. Nếu chưa có trong danh sách thì làm bước 2 (Archive) trước: Xcode tự đăng ký Bundle ID.
   - SKU: `echiu-ios`
   - User Access: **Full Access**
3. Bấm **Create**.

## 2. Build và tải bản build lên

1. Build web rồi chép vào app iOS:
   ```bash
   npm run build && npx cap sync ios
   npx cap open ios
   ```
2. Trong Xcode, ô chọn máy ở thanh trên cùng chọn **Any iOS Device (arm64)**.
3. Kiểm tra **App → General → Identity**: Version `1.1.0`, Build `14`. Mỗi lần tải lên App Store Connect, **Build phải lớn hơn lần trước**.
4. **Product → Archive**. Xong sẽ mở cửa sổ Organizer.
5. Chọn bản vừa archive → **Distribute App** → **App Store Connect** → **Distribute**. Cứ để mặc định, Xcode tự ký và tải lên.
6. Khoảng 10–30 phút sau, bản build hiện trong App Store Connect → app → tab **TestFlight**. Apple gửi email khi xử lý xong.

Lưu ý:
- Nếu Xcode báo *"iOS 26.x is not installed"*: xem cách xử lý trong `README.md` (mục iOS), không cần tải gói 10 GB.
- Câu hỏi **mã hoá (Export Compliance)** không hiện ra vì `Info.plist` đã khai `ITSAppUsesNonExemptEncryption = NO` (app chỉ dùng HTTPS).

### Thử trước bằng TestFlight (không bắt buộc)

- Tab **TestFlight → Internal Testing → ＋** → thêm email Apple ID của bạn và người ấy → cài app **TestFlight** trên iPhone để nhận bản thử.
- Người thử nội bộ không cần Apple duyệt. Người thử bên ngoài (External Testing) thì cần Apple duyệt bản đầu, thường mất 1 ngày.

## 3. Thông tin ứng dụng (App Information)

Vào app → **App Information** (cột trái, mục General).

| Mục | Giá trị |
| --- | --- |
| Name | `Magic Tongue: Co-op Frogs` |
| Subtitle (29/30) | `2-player co-op frog adventure` |
| Category: Primary | **Games** → subcategory **Puzzle** và **Adventure** |
| Category: Secondary | để trống |
| Content Rights | **No**, app không dùng nội dung của bên thứ ba |
| Age Rating | bấm **Edit**, trả lời như bảng ở mục 3.1 |
| License Agreement | để mặc định (EULA chuẩn của Apple) |

### 3.1 Phân loại độ tuổi (Age Rating)

| Câu hỏi | Trả lời |
| --- | --- |
| Cartoon or Fantasy Violence (bạo lực hoạt hình) | **Infrequent/Mild**: ếch đánh Ong, Bướm và Rắn Điện bằng lưỡi. Không có máu, Ong/Bướm bị hạ thì nổ thành trái tim |
| Realistic Violence, Horror/Fear, Sexual Content, Nudity, Profanity, Alcohol/Tobacco/Drugs, Mature Themes, Medical, Gambling, Contests | **None** / **No** |
| Unrestricted Web Access | **No** |
| User-Generated Content | **No**. Tên người chơi chỉ hiện cho người cùng phòng |
| Messaging and Chat | **No**. Chỉ có biểu cảm emoji có sẵn, không gõ tin nhắn |
| Advertising | **Yes** |
| Parental Controls / Age Assurance | **No** |

Kết quả dự kiến: **9+** (do có bạo lực hoạt hình nhẹ).

## 4. Quyền riêng tư của ứng dụng (App Privacy)

Vào app → **App Privacy** (mục Trust & Safety).

1. **Privacy Policy URL**:
   ```
   https://quangninh-io.github.io/privacy-policy/ech-iu/policy.html
   ```
2. **Data Collection** → **Get Started** → *"Do you or your third-party partners collect data from this app?"* → **Yes, we collect data from this app**.
3. Tích các loại dữ liệu trong bảng dưới. Loại nào **không có trong bảng thì để trống**.

### 4.1 Ai thu thập dữ liệu gì

| Nguồn | Dữ liệu |
| --- | --- |
| Game (Firebase Realtime Database + Firebase Auth ẩn danh) | Tên người chơi tự đặt, mã người chơi ẩn danh, trạng thái chơi (vị trí, màn, biểu cảm), thống kê màn đã vào / đã qua |
| Firebase Crashlytics | Nhật ký sự cố, thông tin chẩn đoán |
| Google AdMob | Mã thiết bị (không có IDFA vì không hỏi ATT), vị trí ước chừng theo IP, tương tác với quảng cáo, chẩn đoán |

### 4.2 Các loại dữ liệu cần tích

Với **mọi** loại dưới đây, câu *"Is this data used for tracking purposes?"* trả lời **No**.

| Nhóm | Loại dữ liệu | Mục đích (Purposes) | Linked to the user? |
| --- | --- | --- | --- |
| Contact Info | **Name** (tên người chơi tự đặt) | App Functionality | **Yes** |
| User Content | **Gameplay Content** | App Functionality | **Yes** |
| Identifiers | **User ID** (mã ẩn danh Firebase) | App Functionality; Analytics | **Yes** |
| Identifiers | **Device ID** | Third-Party Advertising; Analytics | **No** |
| Location | **Coarse Location** | Third-Party Advertising; Analytics | **No** |
| Usage Data | **Product Interaction** | App Functionality; Analytics; Third-Party Advertising | **Yes** |
| Usage Data | **Advertising Data** | Third-Party Advertising; Analytics | **No** |
| Diagnostics | **Crash Data** | App Functionality; Analytics | **No** |
| Diagnostics | **Performance Data** | App Functionality; Analytics | **No** |
| Diagnostics | **Other Diagnostic Data** | App Functionality; Analytics | **No** |

Không tích: Health & Fitness, Financial Info, Precise Location, Email, Phone, Physical Address, Contacts, Photos/Videos, Audio, Browsing History, Search History, Purchases, Sensitive Info, Emails or Text Messages, Other User Content.

4. Bấm **Publish** ở góc trên phải để lưu phần quyền riêng tư.

## 5. Giá và phạm vi phát hành (Pricing and Availability)

- Price: **USD 0 (Free)**.
- Availability: **All countries or regions**.
- App miễn phí chỉ cần đã đồng ý thoả thuận **Free Apps Agreement** (mặc định có sẵn). Tiền quảng cáo trả qua AdMob, không qua Apple, nên không cần khai thuế / ngân hàng trên App Store Connect.

## 6. Trang phiên bản 1.1.0 (iOS App → 1.1.0 Prepare for Submission)

Điền bản **English (U.S.)** trước. Rồi bấm ô ngôn ngữ ở góc trên phải → **Add Language → Vietnamese** → dán bản tiếng Việt. Ảnh chụp có riêng bộ tiếng Anh và tiếng Việt, tải bộ nào vào đúng ngôn ngữ đó.

### 6.1 Ảnh chụp màn hình

| Mục | Yêu cầu | File |
| --- | --- | --- |
| Ô nhận 2556 × 1179 | 1–10 ảnh, xoay ngang | `docs/image/ios/iphone/en/` và `.../vi/` ✅ |
| iPhone 6.5" (ô nhận 2778 × 1284) | 1–10 ảnh, xoay ngang | `docs/image/ios/iphone-6.5/en/` và `.../vi/` ✅ |
| iPhone 6.9" (ô nhận 2796 × 1290) | 1–10 ảnh, xoay ngang | `docs/image/ios/iphone-6.9/en/` và `.../vi/` ✅ |
| Search result | 3840 × 2560 | `docs/image/ios/search/` ✅ (bản `en` và `vi`) |
| iPad | Không cần, app chỉ chạy trên iPhone | |

Mỗi bộ 8 ảnh. Xem dòng kích thước ghi dưới ô thả ảnh rồi lấy đúng thư mục; sai cỡ thì App Store Connect báo *File dimensions are invalid*. Nếu lúc gửi duyệt Apple đòi ảnh màn hình lớn thì up thêm bộ 6.5" hoặc 6.9".

Tải theo thứ tự tên file 01 → 08. Banner 5244 × 2950 ở `docs/image/ios/banner/` để quảng bá, App Store không có ô bắt buộc cho ảnh này.

### 6.2 🇺🇸 English (U.S.), mặc định

**Promotional Text** (162/170, sửa được bất cứ lúc nào, không cần duyệt lại)
```
Grab your favorite person and hop home together! Swallow, spit and swing across 10 levels, dodge the Bee and the Butterfly, and beat the Electric Snake as a team.
```

**Description** (không dùng emoji: App Store Connect báo lỗi *invalid characters*)
```
Magic Tongue is a cute co-op platformer made for two — best played with your partner, your best friend or anyone you love. Each of you controls a little frog, and neither of you can reach home alone.

A TONGUE FOR EVERYTHING
• Swallow your partner, then spit them across a wide river or up a tall wall
• Pull each other up with your tongue, or fish your partner out when they fall in
• Stick your tongue on a flower and swing over the thorns
• Stand on each other's heads to reach high ledges
• Hold a wooden button so your partner can pass the gate or cross the bridge
• Love Bridges and Twin Gates only open when you stay close together

PLAY TOGETHER, ANYWHERE
• Create a room and send the 4-letter code or a link to your partner
• Your partner can join from the app or straight from a web browser, no install needed
• Send cute emotes to each other while you play

10 LEVELS, 10 STAGES OF LOVE
From "Getting to Know You" all the way to "Coming Home". Share 5 lives per level, collect flies, reach checkpoints and make it home together.

TROUBLEMAKERS
• The Bee and the Butterfly try to come between you
• The Electric Snake guards the end of each level, and the final boss has five heads
• Boys and girls have their own skills: the Heavy Tongue shot, or a longer tongue and the Lotus Shield
• Pick up beetles, air bubbles and fireflies to protect yourselves

AND MORE
• 4 cute characters to choose from
• Classic and Christmas themes
• Simple touch controls, made for phones held sideways
• English and Vietnamese

Grab your favorite person, stick out your tongue and hop home together!
```

**Keywords** (100/100, không cách sau dấu phẩy; không lặp lại chữ đã có trong tên app)
```
2 player,couple,coop,multiplayer,partner,platformer,puzzle,cute,love,friends,duo,together,girlfriend
```

| Mục | Giá trị |
| --- | --- |
| Support URL | `https://quangninh-io.github.io/privacy-policy/ech-iu/support.html` |
| Marketing URL | để trống, hoặc `https://quangninh-io.github.io` |

### 6.3 🇻🇳 Tiếng Việt (Vietnamese)

**Tên** (27/30)
```
Chiếc Lưỡi Thần Kỳ: Ếch Đôi
```

**Phụ đề / Subtitle** (28/30)
```
Hai chú ếch cùng nhau về nhà
```

Tên và phụ đề tiếng Việt sửa ở mục **App Information** (đổi ngôn ngữ ở góc trên phải sang Vietnamese), không phải ở trang phiên bản.

**Văn bản quảng cáo / Promotional Text** (102/170)
```
Rủ người thương cùng nhảy về nhà! Nuốt, nhổ, đu hoa qua 10 màn, né Ong và Bướm, cùng nhau hạ Rắn Điện.
```

**Mô tả / Description**
```
Chiếc Lưỡi Thần Kỳ là game đi cảnh dễ thương dành cho hai người, chơi cùng người yêu, bạn thân hay bất kỳ ai bạn thương. Mỗi người điều khiển một chú ếch, và không ai về được tới nhà nếu thiếu người kia.

CÁI LƯỠI LÀM ĐƯỢC MỌI THỨ
• Nuốt người ấy vào miệng rồi nhổ qua sông rộng hay lên tường cao
• Lè lưỡi kéo nhau lên chỗ cao, vớt người ấy lên khi lỡ rơi xuống nước
• Lè lưỡi vào bông hoa để đu qua bãi gai
• Đứng lên đầu nhau để với tới bục cao
• Giữ nút gỗ để mở cổng, bắc cầu cho người ấy đi qua
• Cầu Tình Yêu và Cổng Đôi chỉ mở khi hai bạn đi sát bên nhau

CHƠI CÙNG NHAU Ở BẤT CỨ ĐÂU
• Tạo phòng rồi gửi mã 4 ký tự hoặc đường link cho người ấy
• Người ấy vào chơi bằng app hoặc ngay trên trình duyệt web, không cần cài đặt
• Gửi biểu cảm dễ thương cho nhau trong lúc chơi

10 MÀN CHƠI, 10 GIAI ĐOẠN CỦA TÌNH YÊU
Từ "Làm quen" tới "Về nhà". Hai bạn dùng chung 5 mạng mỗi màn, ăn ruồi, chạm điểm hồi sinh và cùng nhau về tới nhà.

KẺ PHÁ ĐÁM
• Tiểu Tam Ong và Bướm tìm cách chia rẽ hai bạn
• Rắn Điện chặn cuối mỗi màn, trùm cuối có tới năm đầu
• Ếch Nam và Ếch Nữ có kỹ năng riêng: Lưỡi Đạn Nặng, hoặc lưỡi dài hơn và Khiên Bông Sen
• Nhặt Bọ Cánh Cứng, Bong Bóng Khí, Đom Đóm để bảo vệ nhau

VÀ CÒN NỮA
• 4 nhân vật dễ thương để chọn
• Giao diện Thường và Giáng sinh
• Điều khiển cảm ứng đơn giản, chơi trên điện thoại xoay ngang
• Tiếng Việt và tiếng Anh

Rủ người thương, lè lưỡi ra và cùng nhau nhảy về nhà nào!
```

**Từ khoá / Keywords** (94/100)
```
2 người,cặp đôi,chơi chung,phối hợp,người yêu,đi cảnh,giải đố,dễ thương,bạn bè,co-op,hai người
```

**Support URL**: giống bản tiếng Anh.

### 6.4 Build

Ở mục **Build** → **Add Build** → chọn bản `1.1.0 (14)` đã tải lên ở bước 2.

### 6.5 Thông tin chung của phiên bản

| Mục | Giá trị |
| --- | --- |
| Copyright | `2026` + tên người bán trên tài khoản Apple Developer, vd. `2026 Bui Quang Ninh` |
| Routing App Coverage File | để trống |
| Version Release | **Manually release this version** (Apple duyệt xong thì bạn tự bấm phát hành) hoặc **Automatically** |

### 6.6 Thông tin cho người duyệt (App Review Information)

- **Sign-in required**: **bỏ tích** (game không cần đăng nhập).
- **Contact Information**: họ tên, số điện thoại (có mã nước, vd. `+84 …`), email `ninhdevelop.io@gmail.com`.
- **Notes** (quan trọng: game cần 2 người, phải chỉ người duyệt cách tự chơi một mình):

```
Magic Tongue is a 2-player online co-op game. No account or sign-in is needed.

How to test with one device plus a computer:
1. Open the app, enter any name and tap "Create a room". A 4-letter room code appears.
2. On a computer or a second device, open https://echgame-2e791.web.app in a web browser, enter a name and type the same room code, then click "Join" (keyboard: arrows/A-D to move, Space to jump, hold the mouse to aim and release to use the tongue).
3. Each player picks a character (one boy, one girl), then the host taps "Start".

Ads: an interstitial or rewarded ad only appears on the "Out of lives" screen (rewarded ad = revive and keep playing). There are no ads during gameplay.
The app does not use the IDFA and does not request tracking permission.
```

## 7. Gửi xét duyệt

1. Kiểm tra lại: App Information, App Privacy, Pricing and Availability và trang phiên bản 1.1.0 đều đã lưu, không còn dấu đỏ.
2. Ở trang phiên bản bấm **Add for Review** → **Submit to App Review**.
3. Lần đầu Apple thường duyệt trong **1–3 ngày**. Nếu bị từ chối, đọc lý do trong **App Review → Messages**, sửa rồi gửi lại.

Lý do hay gặp với game này:
- *Guideline 2.1 (không thử được hết chức năng)*: người duyệt không có người chơi cùng. Ghi chú ở mục 6.6 chính là để tránh lỗi này. Nếu vẫn bị, trả lời trong Messages kèm video quay hai máy chơi cùng nhau.
- *Guideline 2.3.10*: mô tả và ảnh chụp không được nhắc tới Android / Google Play.

## 8. Quảng cáo AdMob

- File **app-ads.txt** ở `https://quangninh-io.github.io/app-ads.txt` dùng chung cho Android và iOS. Lấy nội dung trong AdMob → Ứng dụng → app-ads.txt.
- Sau khi app lên App Store: vào AdMob → app iOS → **App settings → App store details → Add** → tìm app trên App Store để liên kết. AdMob cần bước này mới xác minh được app-ads.txt và trả quảng cáo đều.
- Người dùng EU/UK: app đã gắn sẵn bảng hỏi đồng ý UMP của Google; cần bật **Privacy & messaging → GDPR** trong AdMob (dùng chung với Android).
- Nên thêm danh sách đầy đủ **SKAdNetworkItems** của Google vào `Info.plist` (hiện mới có `cstr6suwn9`). Không có cũng được duyệt, nhưng đủ danh sách thì AdMob trả giá quảng cáo cao hơn.

## 9. Lần cập nhật sau

1. Sửa code → trong Xcode **App → General → Identity**: tăng **Build** (bắt buộc) và **Version** (nếu đổi phiên bản). Nhớ tăng cả `versionCode` / `versionName` bên Android cho khớp.
2. Build và archive:
   ```bash
   npm run build && npx cap sync ios
   npx cap open ios
   ```
   Rồi **Any iOS Device → Product → Archive → Distribute App → App Store Connect**.
3. App Store Connect → app → **＋** cạnh *iOS App* → nhập số phiên bản mới → điền **What's New in This Version** (cả tiếng Anh và tiếng Việt) → chọn build mới → **Add for Review**.
