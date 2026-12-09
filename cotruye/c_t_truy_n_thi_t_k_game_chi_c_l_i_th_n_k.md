# Chiếc Lưỡi Thần Kỳ (Ếch Iu) — Cốt Truyện & Thiết Kế 10 Màn Chơi

* **Tên hiển thị:** Chiếc Lưỡi Thần Kỳ / Magic Tongue (`com.mkeyio.echiu`)
* **Thể loại:** Co-op 2 người chơi qua mạng (Platformer giải đố & đánh Boss)
* **Quy tắc cốt lõi:** Hai người dùng chung **5 mạng mỗi màn**, một mình không ai về đích được, cả hai phải cùng nhảy vào **Bông Sen Đích** để qua màn.

---

## 1. Cốt truyện tổng thể

Trong vương quốc Đầm Lầy xanh mướt, có hai chú ếch kỳ lạ — dù là ếch nhưng **cả hai đều không biết bơi** (chạm nước là mất mạng ngay). Bù lại, họ sở hữu **Chiếc Lưỡi Thần Kỳ** có thể vươn xa để đu hoa, kéo nhau lên bục cao, thậm chí nuốt gọn rồi nhổ đối phương bay qua những chướng ngại tưởng chừng bất khả thi.

Sau lần tình cờ chạm mặt ở bìa đầm lầy, hai nhân vật quyết định cùng nhau đi tìm **Bông Sen Ngôi Nhà** — tổ ấm trong truyền thuyết nằm ở cuối vùng đất. Hành trình của họ trải qua **10 giai đoạn của tình yêu**, từ lúc bỡ ngỡ **Làm quen** cho tới ngày chính thức **Về nhà**.

Thế nhưng con đường ấy không hề êm đềm. Ngay khi cả hai vừa bắt đầu thân thiết, bộ đôi phá đám **Tiểu Tam Ong** và **Tiểu Tam Bướm** liên tục xuất hiện quấy rối, tìm mọi cách chia rẽ. Đáng sợ hơn, từ giai đoạn **Tán tỉnh (Level 3)** trở đi, **Rắn Điện** — kẻ săn mồi khét tiếng và là Final Boss của đầm lầy — bắt đầu truy sát cặp đôi bằng những tia sét chết người. Hai ếch buộc phải tận dụng mọi kỹ năng của chiếc lưỡi, thu thập các vật phẩm phòng vệ dọc đường và cuối cùng là **tiêu diệt Rắn Điện** ngay trước bậc cửa thì mới có thể về tới nhà.

---

## 2. Hệ thống nhân vật

### 2.1. Hai nhân vật chính (Có kỹ năng đánh Boss)
Ở sảnh chờ, 4 tạo hình sẵn có được chia thành 2 vai trò bổ trợ (hai người không chọn trùng nhân vật):
* **Nhóm Ếch Nam** *(Ếch xanh / Tròn trai)* — Vai trò: **Chủ công & Phá giáp**
* **Nhóm Ếch Nữ** *(Ếch be / Tròn gái)* — Vai trò: **Bắn tỉa & Tạo khiên cứu mạng**

| Nhân vật | Kỹ năng | Cơ chế & Tác dụng |
| :--- | :--- | :--- |
| **Ếch Nam** | **Lưỡi Đạn Nặng** *(Giữ nút LƯỠI 0,7s rồi thả)* | Bắn cú lưỡi bọc lực gây **2 sát thương** vào Rắn Điện và **phá lớp Giáp Điện** (từ Level 6 trở đi). |
| **Ếch Nam** | **Nuốt & Phản Đòn** *(Dùng cơ chế nuốt – nhổ)* | Nuốt gọn **mũi chích của Ong** hoặc **cầu sét của Rắn** rồi nhổ ngược lại trúng kẻ địch, làm chúng bị choáng 2–3 giây. |
| **Ếch Nữ** | **Lưỡi Tơ Tầm Xa** *(Chạm nhanh nút LƯỠI)* | Tầm lưỡi xa hơn 30% và thu về nhanh hơn, dễ bắn tỉa Rắn từ xa hoặc khi đang đu hoa; gây **1 sát thương** và làm chậm tốc độ tụ điện của Rắn trong 1,5 giây. |
| **Ếch Nữ** | **Khiên Bông Sen** *(Hồi chiêu 8 giây)* | Tạo vòng khiên trong 2 giây quanh bản thân và ếch đứng sát cạnh: **chặn 1 đòn điện/mũi chích** không mất mạng, đồng thời **giải ngay hiệu ứng đảo phím** từ phấn Bướm. |
| **Combo Đôi** | **Đạn Tình Yêu** *(Khiên + Nuốt + Nhổ)* | Ếch Nữ bật *Khiên Bông Sen* → Ếch Nam **nuốt Ếch Nữ rồi nhổ thẳng vào Rắn Điện**: không mất mạng, gây **3 sát thương** và cắt ngang chiêu tụ sét của Boss. |

---

### 2.2. Hai nhân vật phá game ("Hội Tiểu Tam")
Mỗi màn từ **Level 2 đến Level 10** đều bố trí **đúng 1 con Ong hoặc 1 con Bướm** chặn ở đoạn thử thách then chốt:

* **Tiểu Tam Ong — *Phi mũi chích bằng mồm***
  * *Hành vi:* Bay tuần tra trên không. Khi thấy ếch trong tầm ngắm, Ong dừng lại **0,6 giây**, phồng má và chớp đỏ báo hiệu rồi **phụt mạnh mũi chích** bay thẳng về phía ếch.
  * *Hậu quả:* Trúng mũi chích làm mất ngay **1 mạng chung**.
  * *Cách hóa giải:* Nhảy/đu hoa né đòn, Ếch Nam **nuốt – nhổ ngược** làm Ong choáng 3 giây, hoặc Ếch Nữ bật *Khiên Bông Sen* / kéo lưỡi cứu đồng đội.
* **Tiểu Tam Bướm — *Rắc phấn gây mê***
  * *Hành vi:* Bay dập dìu phía trên bãi gai, bờ sông hoặc dãy bông hoa. Cánh vỗ nhanh phát sáng hồng **0,5 giây** rồi rắc xuống dải **bụi phấn hồng** rơi chậm lơ lửng.
  * *Hậu quả:* Không trừ mạng trực tiếp nhưng gây hiệu ứng **"Mê Muội" trong 3 giây** — **đảo ngược phím trái/phải**, khiến ếch rất dễ tự nhảy xuống nước hoặc bãi gai.
  * *Cách hóa giải:* Ếch Nam **lè lưỡi nuốt** người yêu vào bụng để xóa sạch hiệu ứng ngay lập tức, hoặc Ếch Nữ bật *Khiên Bông Sen* đi xuyên màn phấn.

---

### 2.3. Final Boss: Rắn Điện
* **Xuất hiện:** Bắt đầu từ **Level 3** và tăng dần máu, tốc độ lẫn chiêu thức qua từng màn cho đến trận tử chiến ở **Level 10**.
* **Tấn công:** Báo hiệu rõ ràng (tụ sáng 0,8 giây) trước khi bắn **tia điện ngang**, **cầu sét bật nảy**, **sét giáng từ trần** và **sàn nhiễm điện**. Trúng điện sẽ trừ 1 mạng chung.
* **Cách tiêu diệt:** Hai ếch dùng **LƯỠI** bắn thẳng vào đầu Rắn kết hợp kỹ năng riêng và Combo Đôi. Từ Level 3–9, đánh hết máu sẽ đuổi Rắn bỏ chạy; riêng **Level 10**, bắt buộc phải **giết chết Rắn Điện** thì lồng điện khóa Bông Sen Ngôi Nhà mới mở ra.

---

## 3. Bộ 3 vật phẩm phòng vệ (Ăn bằng lưỡi)

Thu thập bằng cách chạm trực tiếp hoặc lè lưỡi ăn (tương tự ăn ruồi). Mỗi ếch chỉ mang tối đa **1 vật phẩm** tại một thời điểm; vật phẩm ở khu vực khó hoặc phòng Boss sẽ tự mọc lại sau **10 giây**.

| Vật phẩm | Thời lượng / Công dụng | Khắc chế trực tiếp |
| :--- | :--- | :--- |
| **Bọ Cánh Cứng** | **Đỡ 1 đòn chí mạng** bất kỳ rồi mới vỡ (tặng 1 giây bất tử để chạy thoát). | Mũi chích của Ong, gai đất/gai trần, tia điện của Rắn. |
| **Bong Bóng Khí** | **1 lần cứu nước:** Rơi xuống nước sẽ nổi lềnh bềnh **3 giây** thay vì chết ngay, kịp nhảy lên bờ hoặc chờ kéo lưỡi. | Sông rộng & hố nước sâu (điểm yếu không biết bơi). |
| **Đom Đóm Cách Điện** | **Miễn nhiễm điện trong 6 giây** kể từ lúc ăn. | Toàn bộ đòn sét và sàn nhiễm điện của Rắn Điện. |

* **Cơ chế "Nuốt để che chở chung":** Nếu một ếch đang mang hiệu ứng vật phẩm rồi **nuốt người yêu vào miệng**, lớp bảo vệ sẽ áp dụng cho cả hai cùng lúc.

---

## 4. Lộ trình 10 Level theo 10 giai đoạn tình yêu

| Level | Giai đoạn | Tiểu Tam (1 con) | Rắn Điện (Tăng dần từ Lv 3) | Vật phẩm phòng vệ |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Làm quen** | *Không có* | *Chưa xuất hiện* | *Không có* |
| **2** | **Thân thiết** | **Ong** *(1 kim chậm)* | *Chưa xuất hiện* | Bong Bóng Khí, Bọ Cánh Cứng |
| **3** | **Tán tỉnh** | **Bướm** *(chùm 3 phấn)* | **Cấp 1 (3 HP):** Tia điện ngang chậm | Đom Đóm Cách Điện |
| **4** | **Mập mờ** | **Bướm** *(dải 5 phấn)* | **Cấp 2 (4 HP):** Tia điện + lặn/trồi đổi bên | Bong Bóng Khí, Đom Đóm |
| **5** | **Mới yêu** | **Ong** *(kim trong hang gai)* | **Cấp 3 (5 HP):** Tia sát đất + cầu sét phản được | Bọ Cánh Cứng, Đom Đóm |
| **6** | **Cãi nhau** | **Ong** *(2 kim liên tiếp)* | **Cấp 4 (6 HP):** Giáp Điện + cột sét chia cắt | Bọ Cánh Cứng, Đom Đóm |
| **7** | **Thấu hiểu** | **Bướm** *(phấn hình quạt)* | **Cấp 5 (7 HP):** Sét trần + cầu điện bật nảy | Bong Bóng Khí, Đom Đóm |
| **8** | **Làm lành** | **Ong** *(bay né + 2 kim tách góc)* | **Cấp 6 (8 HP):** Trườn nhanh + chùm 2 tia điện | Bọ Cánh Cứng, Bong Bóng Khí |
| **9** | **Đồng hành** | **Bướm** *(bay đón đầu)* | **Cấp 7 (10 HP):** Truy đuổi dọc màn chơi | Đủ cả 3 vật phẩm |
| **10** | **Về nhà** | **Ong** *(loạt 3 kim liên hoàn)* | **Final Boss (12 HP – 3 Pha):** Giết Rắn mở đích | Bọ Cánh Cứng, Đom Đóm (mọc lại) |

---

### Chi tiết cốt truyện từng màn

1. **Level 1 — Làm quen:** Hai chú ếch chạm mặt bên bờ cỏ bình yên. Chưa có kẻ phá đám hay Boss; cả hai học đi, nhảy, đứng lên đầu nhau, nuốt, nhổ và đu hoa qua các biển gợi ý dọc đường.
2. **Level 2 — Thân thiết:** Đứng trước con sông quá rộng, một người phải tin tưởng giao mình cho đối phương nuốt rồi nhổ sang bờ bên kia, giữ nút bắc cầu và vượt tường cao 4 ô. **Tiểu Tam Ong** lần đầu xuất hiện phi mũi chích quấy rối; cặp đôi làm quen với **Bong Bóng Khí** và **Bọ Cánh Cứng**.
3. **Level 3 — Tán tỉnh:** Thung lũng hoa lãng mạn với thử thách đu lưỡi qua bãi gai và giữ cổng. **Tiểu Tam Bướm** rắc phấn gây đảo phím quanh bông hoa. Cuối màn, **Rắn Điện** lần đầu lộ diện bắn tia điện ngang; hai ếch ăn **Đom Đóm Cách Điện** và lè lưỡi bắn đủ 3 máu để đuổi Rắn.
4. **Level 4 — Mập mờ:** Cảm xúc lúc ẩn lúc hiện như các bục di động và nút mở cổng bất đối xứng. **Tiểu Tam Bướm** rắc dải phấn rộng, còn **Rắn Điện** (4 HP) liên tục lặn xuống đất rồi trồi lên ở đầu sàn đối diện sau mỗi đòn đánh.
5. **Level 5 — Mới yêu:** Bước vào **Hang gai** chật hẹp, trần phủ đầy gai buộc cả hai phải "nhún nhường" chạm nhẹ để nhảy thấp, giữ cổng và kéo lưỡi thật nhanh né **Tiểu Tam Ong**. **Rắn Điện** (5 HP) bắt đầu bắn cầu sét để Ếch Nam tập phản đòn.
6. **Level 6 — Cãi nhau:** Địa hình tách hai ếch đi hai tầng riêng biệt nhưng vẫn phải bấm nút mở đường cho nhau. **Tiểu Tam Ong** bắn 2 mũi chích liên tiếp. **Rắn Điện** (6 HP) bật **Giáp Điện** và dựng cột sét chia cắt, buộc Ếch Nam gồng *Lưỡi Đạn Nặng* phá giáp và Ếch Nữ che chắn.
7. **Level 7 — Thấu hiểu:** Hầm sâu nhiều nước và bông hoa treo cao, nơi hai ếch học cách che chở điểm yếu cho nhau trước **Tiểu Tam Bướm** rắc phấn hình quạt và **Rắn Điện** (7 HP) giáng sét từ trần xuống kết hợp cầu điện bật nảy.
8. **Level 8 — Làm lành:** Không khí ấm áp trở lại với thử thách cầu gỗ sập tốc độ cao, buộc kéo lưỡi cứu nhau trong tích tắc khỏi **Tiểu Tam Ong**. **Rắn Điện** (8 HP) trườn nhanh bắn chùm 2 tia điện — thời điểm lý tưởng để tung **Combo Đạn Tình Yêu**.
9. **Level 9 — Đồng hành:** Chặng đường dài hội tụ đủ sông rộng, bãi gai, tường cao và hang trần gai cùng cả 3 vật phẩm phòng vệ. Sau khi vượt **Tiểu Tam Bướm** bay đón đầu, **Rắn Điện** (10 HP) trườn đuổi sát phía sau, ép cặp đôi vừa chạy phối hợp vừa quay đầu bắn lưỡi cầm chân.
10. **Level 10 — Về nhà:** Chặng cuối dẫn tới **Bông Sen Ngôi Nhà**. Sau khi vượt qua **Tiểu Tam Ong** tinh nhuệ, hai ếch bước vào trận tử chiến với **Final Boss Rắn Điện (12 HP – 3 Pha)**:
    * *Pha 1 (12 → 8 HP):* Phá Giáp Điện và phản cầu sét.
    * *Pha 2 (8 → 4 HP):* Sàn nhiễm điện buộc đu 2 bông hoa trên cao kết hợp *Khiên Bông Sen* và *Đom Đóm Cách Điện*.
    * *Pha 3 (4 → 0 HP):* Rắn cuồng nộ bắn 3 đợt sét liên thanh rồi quá tải (choáng 3 giây) để cặp đôi tung đòn kết liễu.
    * *Kết thúc:* Rắn Điện tan biến thành mưa **ruồi thưởng**, lồng điện tắt lịm, cả hai cùng nhảy vào bông sen đón màn hình chúc mừng **"Hai bạn đã về tới nhà!"**.

---

## 5. Ghi chú tích hợp nhanh vào codebase hiện tại

* **Bản đồ ASCII (`src/game/levels.ts`, lưới 32px):** Mở rộng từ 5 lên **10 màn**, bổ sung ký tự mới cho quái (`B`: Ong, `M`: Bướm, `K`: Rắn Điện) và vật phẩm (`C`: Bọ Cánh Cứng, `O`: Bong Bóng Khí, `D`: Đom Đóm Cách Điện). Đặt 1 điểm hồi sinh ngay trước cửa phòng Boss từ Level 3–10.
* **Đồng bộ mạng (`src/net/room.ts`, Firebase Realtime Database):** Chủ phòng tính AI của Ong, Bướm, Rắn Điện và phát sự kiện (`bee_shoot`, `butterfly_dust`, `boss_action`, `boss_hit`, `item_pickup`) để hai máy đồng bộ mượt mà không tốn băng thông.
* **Giao diện Giáng sinh 🎄 (`src/game/draw.ts`, `sprites.ts`):** Mũi chích Ong → *que kẹo gậy nhọn*; phấn Bướm → *bông tuyết hồng*; Rắn Điện → *quấn dây đèn nhấp nháy*; 3 vật phẩm → *Quả Châu Giáp Đỏ, Quả Cầu Tuyết, Ngôi Sao Đèn Nháy*.