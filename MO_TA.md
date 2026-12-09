# Chiếc Lưỡi Thần Kỳ (Ếch Iu) — Mô tả game

## Game là gì

Game đi cảnh (platformer) **2 người chơi cùng nhau qua mạng**, làm cho các cặp đôi. Mỗi người điều khiển một chú ếch. Hai người phải giúp nhau mới qua được màn: một mình không ai về đích được.

- Chơi được trên **app Android, app iOS và trình duyệt web**. Người dùng app và người dùng web vào chung một phòng được.
- Có **tiếng Việt và tiếng Anh**. Game tự chọn theo ngôn ngữ của máy, đổi được ở trang chủ.
- Tên hiển thị: *Chiếc Lưỡi Thần Kỳ* / *Magic Tongue*. Mã app: `com.mkeyio.echiu`.

## Cách chơi

Mục tiêu mỗi màn: **cả hai ếch cùng vào bông sen ở đích**.

Các hành động của ếch:

| Hành động | Tác dụng |
| --- | --- |
| Đi trái/phải, nhảy | Giữ nút nhảy lâu thì nhảy cao, chạm nhanh thì nhảy thấp (dùng khi trần có gai) |
| **Lè lưỡi vào người ấy** | Nuốt người ấy vào miệng, mang theo mình |
| **Nhổ ra** | Bấm lưỡi lần nữa để nhổ người ấy đi xa hoặc lên cao: qua sông rộng, lên tường cao |
| **Lè lưỡi kéo** | Kéo người ấy về phía mình, ví dụ kéo lên bục cao |
| **Lè lưỡi vào bông hoa** | Treo người lên và đu qua bãi gai hoặc sông. Bấm Nhảy để buông |
| **Đứng lên đầu nhau** | Một người đứng yên, người kia nhảy lên đầu để với tới chỗ cao |
| **Đứng lên nút gỗ** | Mở cổng hoặc bắc cầu. Rời nút ra là cổng đóng lại, nên phải có người giữ cho người kia đi qua |

Những thứ khác trong màn:

- **Nguy hiểm:** gai dưới đất, gai trên trần, nước (ếch không biết bơi). Chạm vào là mất một mạng.
- **Ván gỗ sập:** đứng lên 0,45 giây là rơi, 3 giây sau mọc lại.
- **Hàng rào điện:** chặn đường tới khi hạ được Rắn Điện.
- **Mạng chung:** hai người dùng chung **5 mạng** mỗi màn. Hết mạng thì thua, chủ phòng chọn chơi lại.
- **Điểm hồi sinh:** khi chết, ếch quay về điểm hồi sinh gần nhất.
- **Ruồi:** ăn để lấy điểm. Bộ đếm ruồi hiện trên màn hình và ở cuối màn.
- **Biển gợi ý:** đặt dọc đường, hướng dẫn cách vượt từng chướng ngại.
- **Biểu cảm:** gửi ❤️ 😘 😆 😤 🆘 cho người ấy ngay trong lúc chơi.

## 10 màn chơi (10 giai đoạn của tình yêu)

Cốt truyện đầy đủ ở `cotruye/`. Từ màn 2, mỗi màn có đúng 1 Tiểu Tam (Ong hoặc Bướm); từ màn 3, cuối màn có phòng Rắn Điện, bị hàng rào điện chặn đường tới khi hạ được Rắn.

| Màn | Tên | Thử thách chính | Tiểu Tam | Rắn Điện |
| :-: | --- | --- | --- | --- |
| 1 | Làm quen | Học đi, nhảy, đứng lên đầu nhau, nuốt, nhổ, đu hoa | — | — |
| 2 | Thân thiết | Nhổ qua sông, bắc cầu, nhổ lên tường 4 ô | Ong (1 kim chậm) | — |
| 3 | Tán tỉnh | Đu hoa qua bãi gai, giữ cổng | Bướm (chùm 3 phấn) | Cấp 1, 3 máu: tia điện ngang chậm |
| 4 | Mập mờ | Bục treo có nút + cầu lúc ẩn lúc hiện, lá sen trên bãi gai | Bướm (dải 5 phấn) | Cấp 2, 4 máu: lặn rồi trồi lên đầu bên kia |
| 5 | Mới yêu | Hang trần gai, bắc cầu, kéo nhau qua cổng | Ong (trong hang) | Cấp 3, 5 máu: tia sát đất + cầu sét |
| 6 | Cãi nhau | Hai ếch đi hai tầng riêng, giữ nút mở cổng cho nhau | Ong (2 kim liền) | Cấp 4, 6 máu: Giáp Điện + cột sét |
| 7 | Thấu hiểu | Hồ sâu, đu chuỗi hoa treo cao | Bướm (phấn hình quạt) | Cấp 5, 7 máu: sét giáng từ trần + cầu sét |
| 8 | Làm lành | Cầu gỗ sập trên nước và trên bãi gai | Ong (bay né, 2 kim xoè) | Cấp 6, 8 máu: trườn qua lại, 2 tia liền |
| 9 | Đồng hành | Chặng dài tổng hợp mọi kỹ năng | Bướm (bay đón đầu) | Cấp 7, 10 máu: đuổi theo sau lưng |
| 10 | Về nhà | Ong tinh nhuệ rồi trận cuối | Ong (loạt 3 kim) | Final Boss 3 đầu, 12 máu, 3 pha |

Final Boss: pha 1 có Giáp Điện và cầu sét; pha 2 sàn nhiễm điện (đu hoa hoặc đứng trên lá sen) kèm sét từ trần; pha 3 Rắn cuồng nộ bắn 3 loạt tia điện (không trúng đòn được), rồi quá tải choáng 3 giây để hai bạn kết liễu. Rắn tan thành mưa ruồi thưởng, lồng điện quanh bông sen tắt.

## Kẻ phá đám

- **Tiểu Tam Ong**: bay tuần tra, thấy ếch thì dừng 0,6 giây phồng má đỏ rồi phi mũi chích. Trúng kim mất 1 mạng.
- **Tiểu Tam Bướm**: cánh phát sáng hồng 0,5 giây rồi rắc phấn rơi chậm. Trúng phấn bị **Mê Muội 3 giây** (đảo phím trái/phải), không mất mạng. Được người ấy nuốt vào bụng hoặc Khiên Bông Sen là hết mê.
- Lè lưỡi trúng Ong/Bướm làm chúng choáng 2 giây (trúng đạn nhổ ngược: 3 giây). Chúng không chết.
- **Rắn Điện**: tụ sáng 0,8 giây trước mỗi đòn. Trúng điện hoặc chạm vào Rắn mất 1 mạng. Lè lưỡi trúng đầu/thân Rắn để trừ máu.

## Kỹ năng riêng

| Nhóm | Kỹ năng | Cách dùng | Tác dụng |
| --- | --- | --- | --- |
| Ếch Nam (Ếch xanh, Tròn trai) | Lưỡi Đạn Nặng | Giữ LƯỠI ≥ 0,7 giây rồi thả (có vòng cam báo đủ lực) | 2 sát thương, phá Giáp Điện |
| Ếch Nam | Nuốt & Phản Đòn | Lè lưỡi trúng kim Ong / cầu sét để ngậm, bấm LƯỠI nhổ ngược | Rắn: 1 sát thương + choáng 2 giây; Ong/Bướm: choáng 3 giây |
| Ếch Nữ (Ếch be, Tròn gái) | Lưỡi Tơ Tầm Xa | Lè lưỡi bình thường | Lưỡi dài hơn 30%, thu nhanh hơn; trúng Rắn làm Rắn tụ điện chậm lại 1,5 giây |
| Ếch Nữ | Khiên Bông Sen | Nút KHIÊN (máy tính: E), hồi 8 giây | 2 giây chặn 1 đòn cho mình và người ấy đứng sát cạnh; giải Mê Muội |
| Cả hai | Combo Đạn Tình Yêu | Ếch Nữ bật Khiên → Ếch Nam nuốt rồi nhổ thẳng vào Rắn | 3 sát thương, cắt ngang chiêu Rắn, không mất mạng. Khiên đứng yên khi đang ở trong miệng |

Đòn thường (lưỡi thường, Ếch Nữ) không xuyên được Giáp Điện; Lưỡi Đạn Nặng, đạn nhổ ngược và Combo thì xuyên và phá giáp (giáp mọc lại sau 6 giây).

## Vật phẩm phòng vệ

Ăn bằng cách chạm vào hoặc lè lưỡi. Mỗi ếch mang tối đa 1 vật phẩm (hiện ở góc trên). Vật phẩm mọc lại sau 10 giây. Chết là mất vật phẩm đang mang.

| Vật phẩm | Tác dụng |
| --- | --- |
| 🪲 Bọ Cánh Cứng | Đỡ 1 đòn bất kỳ (kim, gai, điện), bật lên và bất tử 1 giây |
| 🫧 Bong Bóng Khí | Rơi xuống nước thì nổi 3 giây: bấm NHẢY lên bờ, hoặc để người ấy lè lưỡi nuốt cứu |
| ✨ Đom Đóm Cách Điện | Miễn nhiễm mọi đòn điện trong 6 giây |

Giao diện Giáng sinh: kim Ong thành kẹo gậy, phấn Bướm thành bông tuyết hồng, Rắn quấn dây đèn nhấp nháy, vật phẩm thành Quả Châu Đỏ, Quả Cầu Tuyết và Ngôi Sao.

## Luồng màn hình

1. **Trang chủ**: nhập tên, chọn **Tạo phòng mới** hoặc nhập **mã phòng 4 ký tự** để vào.
2. **Sảnh chờ**:
   - Hiện mã phòng và nút **Gửi link cho người ấy**. Link mở bản web, nên người chưa cài app vẫn vào được.
   - Mỗi người chọn một trong **4 nhân vật**: Ếch xanh, Ếch be, Tròn trai, Tròn gái. Hai người không chọn trùng nhau được.
   - Chủ phòng chọn **màn chơi** và **giao diện**: Thường 🌿 hoặc Giáng sinh 🎄.
   - Chủ phòng bấm **Bắt đầu** khi đã đủ 2 người.
3. **Đang chơi**:
   - Trên màn hình có số mạng, số ruồi, độ trễ mạng (ping), nút biểu cảm và nút tạm dừng.
   - Nút điều khiển trên điện thoại: ◀ ▶ bên trái, **LƯỠI** và **NHẢY** bên phải.
4. **Tạm dừng**: chơi tiếp, về điểm hồi sinh, chơi lại màn (cả hai), về sảnh, bật/tắt âm thanh, rời phòng. Game vẫn chạy bên phía người kia.
5. **Kết thúc**:
   - Qua màn thì tự sang màn tiếp theo.
   - Hết mạng thì hiện màn hình thua.
   - Về tới nhà thì hiện màn hình chúc mừng *"Hai bạn đã về tới nhà!"*.
6. **Khi người kia mất kết nối**: game báo và chờ người đó quay lại phòng.

## Điều khiển

| Điện thoại (xoay ngang) | Máy tính |
| --- | --- |
| ◀ ▶ để đi | ← → hoặc A D |
| NHẢY | Space / W / ↑ |
| LƯỠI: chạm để bắn, giữ và kéo để ngắm | Giữ chuột trái để ngắm, thả ra để bắn; phím J để bắn thẳng (thả phím mới bắn) |
| Ếch Nam giữ LƯỠI 0,7 giây rồi thả: Lưỡi Đạn Nặng | Giữ chuột / J 0,7 giây rồi thả |
| Ếch Nữ: nút KHIÊN (phía trên nút LƯỠI) | E (hoặc L, Shift) |
| Đang ở trong miệng người ấy: bấm NHẢY để thoát ra | |

## Riêng trên app điện thoại

- Chỉ chạy màn hình ngang, ẩn thanh trạng thái, giữ màn hình luôn sáng.
- **Rung** khi có va chạm hoặc sự kiện.
- Nút gửi link mở bảng chia sẻ của hệ điều hành.
- Nút Back trên Android lùi dần theo thứ tự: đóng menu → tạm dừng → rời phòng → thoát app.
- Lỗi được gửi về **Firebase Crashlytics** để theo dõi.

## Kỹ thuật (tóm tắt)

- **Công nghệ:** TypeScript và Vite, vẽ trên Canvas, không dùng engine game. Hai app native được đóng gói bằng **Capacitor**.
- **Mạng:** dùng **Firebase Realtime Database**, đăng nhập ẩn danh.
  - Mỗi máy tự tính chuyển động cho ếch của mình, rồi gửi vị trí khoảng 15 lần mỗi giây.
  - Máy kia nội suy các vị trí này để ếch của người ấy di chuyển mượt.
  - Các tương tác như nuốt, nhổ, ăn ruồi, điểm hồi sinh, biểu cảm được gửi dưới dạng sự kiện.
  - Chủ phòng quyết định khi nào qua màn.
  - Kẻ địch: chủ phòng tính AI của Ong, Bướm, Rắn Điện và máu Rắn, gửi vị trí ~10 lần/giây vào `rooms/{mã}/foe`. Đạn được phát một lần lúc bắn (sự kiện `shot`), hai máy tự mô phỏng cùng công thức. Mỗi máy tự xét đạn trúng ếch của mình; lưỡi/đạn nhổ ngược của máy khách trúng địch thì gửi `fhit` cho chủ phòng.
- **Chế độ thử:** khi chưa cấu hình Firebase, có thể mở 2 tab trên cùng một trình duyệt để chơi với nhau.
- **Âm thanh:** được tạo bằng code, không dùng file âm thanh.
- **Bản đồ:** mỗi màn vẽ bằng ký tự ASCII trong `src/game/levels.ts`, mỗi ô 32px. File này sinh bằng `python3 scripts/genlevels.py src/game/levels.ts`: sửa màn trong script rồi chạy lại (chạy không có tham số để in bản đồ kèm thước toạ độ).

### Các file chính

| File | Làm gì |
| --- | --- |
| `src/main.ts` | Các màn hình: trang chủ, sảnh, chơi, tạm dừng, thắng/thua |
| `src/game/game.ts` | Lõi game: vật lý, lưỡi, nuốt/nhổ, đu hoa, chết/hồi sinh, đồng bộ, camera |
| `src/game/levels.ts` | Bản đồ, biển gợi ý, kiểu Ong/Bướm và cấp Rắn của 10 màn (sinh từ `scripts/genlevels.py`) |
| `src/game/foes.ts` | Ong, Bướm, Rắn Điện: AI, đạn, máu, đồng bộ |
| `src/game/drawFoes.ts` | Vẽ kẻ địch, đạn, vật phẩm, hàng rào điện, ván sập, khiên |
| `src/game/level.ts` | Đọc bản đồ ASCII thành dữ liệu màn chơi |
| `src/game/draw.ts`, `tiles.ts`, `sprites.ts` | Vẽ ếch, địa hình, gai, nước, hoa, giao diện Giáng sinh |
| `src/game/input.ts` | Nhận cảm ứng, bàn phím và chuột |
| `src/game/audio.ts` | Âm thanh |
| `src/game/remote.ts` | Làm mượt chuyển động của ếch người ấy |
| `src/game/constants.ts` | Thông số vật lý, lưỡi, nhân vật, số mạng, giao diện |
| `src/net/room.ts` | Phòng 2 người: tạo/vào phòng, chọn nhân vật, chuyển màn, trừ mạng, sự kiện |
| `src/net/firebaseStore.ts` / `localStore.ts` | Kết nối Firebase / chế độ thử 2 tab |
| `src/i18n.ts` | Chữ tiếng Việt và tiếng Anh |
| `src/native.ts` | Tính năng app: rung, chia sẻ, nút Back, Crashlytics |
