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

- **Nguy hiểm:** gai dưới đất, gai trên trần, nước (ếch không biết bơi). Chạm gai trần là mất một mạng. **Rơi xuống nước hoặc gai dưới đất** thì ếch **chới với 1,3 giây** (vòng đỏ + 🆘 trên đầu, không tự nhảy lên được): người ấy lè lưỡi trúng là vớt lên, quá giờ mới mất mạng. Có Khiên / Bọ Cánh Cứng thì gai bị đỡ như thường; có Bong Bóng Khí thì nổi trên nước và tự nhảy lên được.
- **Ván gỗ sập:** đứng lên 0,45 giây là rơi, 3 giây sau mọc lại.
- **Hàng rào điện:** chặn đường tới khi hạ được Rắn Điện.
- **Mạng chung:** hai người dùng chung **5 mạng** mỗi màn. Hết mạng thì thua, chủ phòng chọn chơi lại.
- **Điểm hồi sinh:** khi chết, ếch quay về điểm hồi sinh gần nhất.
- **Ruồi:** ăn để lấy điểm: chạm vào hoặc **lè lưỡi đớp** (lưỡi quét qua ruồi là ăn luôn, vẫn bay tiếp tới hoa / người ấy phía sau). Bộ đếm ruồi hiện trên màn hình và ở cuối màn.
- **Biển gợi ý:** đặt dọc đường, hướng dẫn cách vượt từng chướng ngại.
- **Biểu cảm:** gửi ❤️ 😘 😆 😤 🆘 cho người ấy ngay trong lúc chơi.

## 10 màn chơi (10 giai đoạn của tình yêu)

Cốt truyện đầy đủ ở `cotruye/`. Từ màn 2 có Tiểu Tam (Ong hoặc Bướm); từ màn 3, cuối màn có phòng Rắn Điện, bị hàng rào điện chặn đường tới khi hạ được Rắn. Mỗi màn có thêm một chuỗi chặng thử thách (lá sen trên nước, bãi gai, tường cao, đu hoa qua hồ, ván sập, trần gai) có điểm hồi sinh xen giữa, càng về sau càng dài. **Từ màn 1, mỗi màn có chặng bắt buộc nuốt / nhổ / kéo lưỡi** (một mình không qua được):
- *Sông rộng 6 ô* (từ màn 3 có cả *bãi gai rộng 6 ô*), không lá sen / hoa: chạy hết tốc nhảy chỉ được ~110–130 px, sông rộng 192 px. **Lưỡi chạm tới người ấy là đớp được**, không có giới hạn riêng ở sông: đứng sát hai mép bờ cách nhau ~180–215 px, Ếch Nữ (214 px) với tới ngay, Ếch Nam (165 px) phải cả hai ra sát mép hoặc người ấy nhảy ra gần hơn. Cách qua: ① nuốt người ấy rồi **nhổ ngang** → người ấy bay đáp đúng bờ bên kia (như vùng bục); ② bạn còn lại ra sát mép để người ấy lè lưỡi kéo sang; không với tới thì lấy đà **nhảy về phía** người ấy; rơi xuống nước / gai thì **chới với 1,3 giây** (như mọi chỗ khác, không bơi, không nhảy lên được); ③ người ấy đứng mép bờ **lè lưỡi liên tục** để vớt lên, quá giờ là mất mạng. Có Bong Bóng Khí thì nổi như thường (nhảy lên được). Ở sông nuốt được người ấy đang đứng.
- *Tường 4 ô*: đứng lên đầu nhau chỉ với tới ~124 px (cần 128) → phải nhổ người ấy lên, rồi người ấy kéo mình lên.
- Số chặng: màn 1–2: 1 sông + 1 tường 4 ô; màn 3–5: 2 sông/bãi gai + tường 4 ô; màn 6–10: thêm 1–3 sông/bãi gai mỗi màn. Có mẹo "lần đầu gặp" riêng cho sông rộng.

Từ màn 5 có chướng ngại **bắt hai bạn phải đi cùng nhau**, khó dần và màn sau luôn dài hơn màn trước (màn 5: 208 ô → màn 10: 785 ô). Màn 5–6: Cầu Tình Yêu, Cổng Đôi, Bậc Tình Yêu; màn 7 thêm Lá Tình Yêu cách quãng; màn 8–10 thêm Leo bậc Tình Yêu và Hầm gai sàn Tình Yêu, cầu dài hơn (tới 20 ô), 2–3 Cổng Đôi mỗi màn:
- **Cổng Đôi** (cột đá hồng có hai trái tim, cao hết màn): chỉ mở khi cả hai ếch cùng đứng trong khoảng 3,5 ô quanh cổng; mở thêm 1,5 giây rồi đóng. Mỗi màn 5–10 đều có Cổng Đôi ngay trước phòng Rắn.
- **Cầu Tình Yêu** (ván hồng có tim, bắc qua hồ): chỉ hiện khi hai ếch cách nhau dưới 5 ô (đang nuốt/bị nuốt cũng tính). Tách xa quá thì cầu nhấp nháy 1,2 giây rồi biến mất. Gần cầu có sợi chỉ nối hai ếch: hồng là đủ gần, xám là quá xa.
- **Bậc Tình Yêu** (màn 6+): bậc hồng cao thấp xen kẽ trên bãi gai, cũng chỉ hiện khi hai ếch ở gần nhau.
- **Lá Tình Yêu cách quãng** (màn 7+): lá hồng rộng 3 ô cách nhau 2 ô nước, nhảy cùng nhịp.
- **Leo bậc Tình Yêu** (màn 8+): bậc hồng mỏng cao dần 2–4–6 ô rồi thấp dần trên bãi gai; người lên trước phải chờ người sau.
- **Hầm gai sàn Tình Yêu** (màn 8+): trần gai, sàn toàn là Cầu Tình Yêu trên nước (10–18 ô).
- Mỗi máy tự tính theo vị trí hai ếch; đạn của kẻ địch bay xuyên qua hai loại ô này để hai máy luôn khớp nhau.

**Vùng bục — bắt buộc nuốt rồi nhổ nhau "nhảy cóc"** (màn 5+): ván gỗ rộng 2 ô chạy lên xuống trên ray chấm, đứng được từ trên, nhảy xuyên từ dưới (không kẹp chết). Bục / cột đá cách nhau **5 ô, xa hơn tầm nhảy**, nên một mình không qua được. Trong vùng bục (cụm bục nới thêm 7 ô mỗi bên, gồm cả đất đầu và cuối chặng):
- Vẫn đứng lên đầu nhau được (cả trên bục đang chạy), nhưng nhảy từ đầu nhau cũng khó tới bục kế tiếp: cách chắc ăn là **nuốt người ấy rồi nhổ**.
- **Đang ngậm người ấy mà nhổ = bay sang chỗ đứng kế tiếp** theo hướng ngắm (phải / trái): người ấy bay theo đường parabol tính sẵn, đáp đúng chỗ đứng kế tiếp (tính trước vị trí bục lúc đáp), giữa chừng không điều khiển được. Người ấy lại lè lưỡi nuốt mình (bị kéo bay sang bục người ấy) rồi nhổ mình sang chỗ sau: thay phiên tới hết vùng. Không còn chỗ kế tiếp theo hướng đó thì nhổ thường.
- Lưỡi trong vùng dài gấp rưỡi (Nam ~7,7 ô, Nữ ~10 ô), nhưng hai bục cạnh nhau chạy ngược nhịp, nên phải chờ **ngang tầm** mới nuốt được; từ bục thấp lưỡi có thể bị cột đá chắn.
- Kiểu chặng: *Bục lên xuống* (dãy bục trên nước hoặc gai, dao động 3 ô) và *Cột đá + bục* (bục chở từ sát gai lên ngang đỉnh cột cao 6 ô, xen kẽ cột / bục, luôn kết thúc bằng bục).
- Bục nhanh dần: chu kỳ 3,8 giây (màn 5) → 3,7 → 3,5 → 3,2 → 3,0 → 2,8 giây (màn 10). Vị trí bục tính theo giờ máy chủ Firebase (`.info/serverTimeOffset`) nên hai máy khớp nhau.
- Độ dài màn (từ màn 5 dài và khó hơn: thêm vùng bục, ván sập, bậc đá, lá sen 1 ô, kẻ địch giữa chặng): màn 5: 362 ô, màn 6: 444, màn 7: 579, màn 8: 735, màn 9: 917, màn 10: 1125.

**Lưỡi nhanh hơn, bắn liên tục**: lưỡi thè ra 1450 px/s, thu về 1900 px/s (trước 1000 / 1300); đang thu lưỡi về mà bấm tiếp thì bắn luôn lưỡi mới, hồi lưỡi chỉ 0,03 giây.

Từ màn 8, kẻ địch ít đi nhưng địa hình khó hơn hẳn: lá sen cách 3 ô (màn 10 chỉ rộng 1 ô), bậc ván sập cao thấp trên bãi gai, leo bậc đá cao dần qua gai, đu hoa trên bãi gai, hầm trần gai có sàn ván sập, cầu ván sập dài 14–16 ô. Thỉnh thoảng Ong/Bướm bay tới theo bước hai ếch (màn 8: 14 giây/lượt, màn 9: 13 giây, màn 10: 12 giây), mỗi loại tối đa 1 con cùng lúc.

| Màn | Tên | Thử thách chính | Tiểu Tam | Rắn Điện |
| :-: | --- | --- | --- | --- |
| 1 | Làm quen | Học đi, nhảy, đứng lên đầu nhau, nuốt, nhổ, đu hoa | — | — |
| 2 | Thân thiết | Nhổ qua sông, bắc cầu, nhổ lên tường 4 ô | Ong (1 kim chậm) | — |
| 3 | Tán tỉnh | Đu hoa qua bãi gai, giữ cổng | Bướm (chùm 3 phấn) | Cấp 1, 5 máu: tia điện ngang chậm |
| 4 | Mập mờ | Bục treo có nút + cầu lúc ẩn lúc hiện, lá sen trên bãi gai | Bướm (dải 5 phấn) | Cấp 2, 8 máu: lặn rồi trồi lên đầu bên kia |
| 5 | Mới yêu | Hang trần gai, bắc cầu, kéo nhau qua cổng | Ong (trong hang) | Cấp 3, 12 máu: tia sát đất + cầu sét |
| 6 | Cãi nhau | Hai ếch đi hai tầng riêng, giữ nút mở cổng cho nhau | Ong (2 kim liền) | Cấp 4, 16 máu: Giáp Điện + cột sét |
| 7 | Thấu hiểu | Hồ sâu, đu chuỗi hoa treo cao | Bướm (phấn hình quạt) | Cấp 5, 20 máu: sét giáng từ trần + cầu sét |
| 8 | Làm lành | Cầu gỗ sập trên nước và trên bãi gai | Ong (bay né, 2 kim xoè), thỉnh thoảng thêm Ong/Bướm | **3 con Rắn riêng biệt**, mỗi con 12 máu: trườn quanh chỗ mình, lướt / lặn bất ngờ, vươn/thu cổ. Hạ hết cả 3 hàng rào mới tắt |
| 9 | Đồng hành | Chặng dài tổng hợp mọi kỹ năng | Bướm (bay đón đầu), thỉnh thoảng thêm Ong/Bướm | **Rắn 3 đầu**, 38 máu: đuổi theo sau lưng, lướt / lặn bất ngờ, vươn/thu cổ |
| 10 | Về nhà | Ong tinh nhuệ rồi trận cuối | Ong (loạt 3 kim) + Bướm, thỉnh thoảng thêm | Final Boss **5 đầu**, 50 máu, 3 pha |

Từ màn 8, cứ vài giây Rắn lại **di chuyển bất ngờ**: rùng mình 0,4 giây rồi lướt vụt sang chỗ khác (luôn dừng trước mặt ếch, không đâm thẳng vào), hoặc lặn xuống rồi trồi lên chỗ xa hai ếch. Màn 8 ba con Rắn giữ khoảng cách với nhau và lần lượt tụ điện (không bắn cùng lúc).

Trước mỗi đòn, Rắn màn 8–10 luôn đổi dáng: **vươn dài cổ** (lúc tụ điện đã thấy cổ dài ra) để bắn 2–5 tia chéo xuống từ trên cao, nên đứng trên lá sen hay hoa treo cũng không an toàn; hoặc **thu ngắn người** nằm rạp rồi phóng tia sát đất về cả hai phía, phải nhảy qua. Lúc thu ngắn đầu Rắn thấp, khó lè lưỡi trúng hơn.

Final Boss (mạnh hơn: hồi chiêu nhanh hơn, tia điện nhanh hơn): pha 1 (50→34 máu) có Giáp Điện và cầu sét; pha 2 (34→17) sàn nhiễm điện (đu hoa hoặc đứng trên lá sen) kèm sét từ trần; cả hai pha xen kẽ vươn/thu cổ. Pha 3 (17→0) Rắn cuồng nộ bắn 4 loạt tia điện (không trúng đòn được), rồi quá tải choáng 2,6 giây để hai bạn đánh, sau đó lặn sang chỗ khác và cuồng nộ tiếp. Rắn tan thành mưa ruồi thưởng, lồng điện quanh bông sen tắt.

## Kẻ phá đám

- **Tiểu Tam Ong**: bay tuần tra, thấy ếch thì dừng 0,6 giây phồng má đỏ rồi phi mũi chích. Trúng kim mất 1 mạng.
- **Tiểu Tam Bướm**: cánh phát sáng hồng 0,5 giây rồi rắc phấn rơi chậm. Trúng phấn bị **Mê Muội 3 giây** (đảo phím trái/phải), không mất mạng. Được người ấy nuốt vào bụng hoặc Khiên Bông Sen là hết mê.
- Lè lưỡi trúng Ong/Bướm làm chúng choáng 2 giây (trúng đạn nhổ ngược: 3 giây); lưỡi và đạn nhổ ngược không giết được chúng.
- **Đạn Ruồi** (cả hai ếch): mỗi ếch tự ăn 2 con ruồi được 1 viên, mang tối đa 9 viên. Bấm nút 🪰 BẮN (máy tính: F) để bắn; đạn tự ngắm Ong/Bướm gần nhất trong tầm ~520px và **hạ gục hẳn** chúng (nổ bụp thành tim). Không có Ong/Bướm thì đạn nhắm Rắn (1 sát thương, bị Giáp Điện chặn), không có gì thì bay thẳng phía trước. Ăn càng nhiều ruồi càng nhiều đạn. Ong/Bướm bị hạ ở màn 8+ vẫn có con mới bay tới.
- **Rắn Điện**: tụ sáng 0,8 giây trước mỗi đòn. Trúng điện hoặc chạm vào Rắn mất 1 mạng. Lè lưỡi trúng đầu/thân Rắn để trừ máu.

## Kỹ năng riêng

| Nhóm | Kỹ năng | Cách dùng | Tác dụng |
| --- | --- | --- | --- |
| Ếch Nam (Ếch xanh, Cà chua trai) | Lưỡi Đạn Nặng | Giữ LƯỠI ≥ 0,7 giây rồi thả (có vòng cam báo đủ lực) | 2 sát thương, phá Giáp Điện |
| Ếch Nam | Nuốt & Phản Đòn | Lè lưỡi trúng kim Ong / cầu sét để ngậm, bấm LƯỠI nhổ ngược | Rắn: 1 sát thương + choáng 2 giây; Ong/Bướm: choáng 3 giây |
| Ếch Nữ (Ếch hồng, Cà chua gái) | Lưỡi Tơ Tầm Xa | Lè lưỡi bình thường | Lưỡi dài hơn 30%, thu nhanh hơn; trúng Rắn làm Rắn tụ điện chậm lại 1,5 giây |
| Ếch Nữ | Khiên Bông Sen | Nút KHIÊN (máy tính: E), hồi 8 giây | 2 giây chặn 1 đòn cho mình và người ấy đứng sát cạnh; giải Mê Muội |
| Cả hai | Combo Đạn Tình Yêu | Ếch Nữ bật Khiên → Ếch Nam nuốt rồi nhổ thẳng vào Rắn | 3 sát thương, cắt ngang chiêu Rắn, không mất mạng. Khiên đứng yên khi đang ở trong miệng |

Đòn thường (lưỡi thường, Ếch Nữ) không xuyên được Giáp Điện; Lưỡi Đạn Nặng, đạn nhổ ngược và Combo thì xuyên và phá giáp (giáp mọc lại sau 6 giây).

## Vật phẩm phòng vệ

Ăn bằng cách chạm vào hoặc lè lưỡi. Mỗi ếch mang được cùng lúc cả 3 loại (mỗi loại 1 cái, hiện ở góc trên; đang có loại nào thì không nhặt thêm loại đó). Vật phẩm mọc lại sau 10 giây. Chết là mất vật phẩm đang mang.

| Vật phẩm | Tác dụng |
| --- | --- |
| 🪲 Bọ Cánh Cứng | Đỡ 1 đòn bất kỳ (kim, gai, điện), bật lên và bất tử 1 giây |
| 🫧 Bong Bóng Khí | Rơi xuống nước thì nổi 3 giây: bấm NHẢY lên bờ, hoặc để người ấy lè lưỡi nuốt cứu |
| ✨ Đom Đóm Cách Điện | Miễn nhiễm mọi đòn điện trong 6 giây |

Giao diện Giáng sinh: kim Ong thành kẹo gậy, phấn Bướm thành bông tuyết hồng, Rắn quấn dây đèn nhấp nháy, vật phẩm thành Quả Châu Đỏ, Quả Cầu Tuyết và Ngôi Sao.

## Hướng dẫn trong game

- **Mẹo lần đầu gặp (tại chỗ)**: lần đầu gặp thứ gì, game hiện khung "💡 Lần đầu gặp" ở giữa phía dưới màn hình, một câu ngắn nói phải làm gì, kèm nút tròn mẫu nhấp nháy giống nút thật. Nền khung trong suốt, làm mờ cảnh phía sau. Kèm mũi tên hồng nhún nhảy chỉ vào chỗ cần dùng, nút cần bấm nhấp nháy, và (trên điện thoại) bàn tay minh hoạ giữ-kéo nút LƯỠI về đúng hướng. Mẹo chướng ngại tắt khi đã làm được, đã vượt qua hoặc đã đi xa; mẹo kẻ địch tự tắt sau 10–14 giây hoặc khi đã đánh trúng. Bấm ✕ để bỏ qua. **Mọi hướng dẫn chỉ tự hiện đúng một lần** (mẹo tại chỗ, biển "?" kể cả biển cùng nội dung ở màn khác, dòng nhắc "đang ngậm / đang nổi…", gợi ý đánh Rắn): mỗi máy nhớ cái đã xem trong `localStorage` (`echiu-tut`); muốn xem lại thì bấm "Bật lại mẹo lần đầu".
  - Có mẹo cho: đi/nhảy (màn 1), bông hoa (đu lưỡi), tường 3 ô (đứng lên đầu nhau), tường 4–5 ô (nuốt rồi nhổ lên, kéo lên), nút gỗ, ván sập, trần gai, Cổng Đôi, Cầu Tình Yêu, bục lên xuống, 3 loại vật phẩm, Ong, Bướm, Đạn Ruồi, Rắn Điện. Mẹo Ong/Bướm/Rắn khác nhau theo vai Nam/Nữ.
- Nút **📖 Hướng dẫn** ở góc trên trái trang chủ, sảnh chờ, và trong menu tạm dừng (không tự bật). Trong đó có nút **Bật lại mẹo lần đầu**.
- 5 tab: Điều khiển (cách giữ-kéo nút LƯỠI để ngắm), Nam & Nữ (bảng so sánh kỹ năng), Nuốt kim (Ếch Nam nuốt kim Ong / cầu sét rồi nhổ ngược), Đánh Rắn (3 cách phá Giáp Điện, cuồng nộ, vươn/thu cổ), Đi cùng nhau (Cổng Đôi, Cầu Tình Yêu, nút gỗ, vật phẩm).
- **Gợi ý trong trận** (khung vàng, 8 giây): lần đầu gặp Giáp Điện (chỉ một lần). Nội dung theo vai: Ếch Nam được nhắc Lưỡi Đạn Nặng / nhổ ngược, Ếch Nữ được nhắc Khiên + Combo. Đánh vào Rắn đang cuồng nộ thì nhắc né và chờ Rắn choáng.

## Luồng màn hình

1. **Trang chủ**: nhập tên, chọn **Tạo phòng mới** hoặc nhập **mã phòng 4 ký tự** để vào.
2. **Sảnh chờ**:
   - Hiện mã phòng và nút **Gửi link cho người ấy**. Link mở bản web, nên người chưa cài app vẫn vào được.
   - Mỗi người chọn một trong **4 nhân vật**: Ếch xanh, Ếch hồng (Nữ), Cà chua trai, Cà chua gái (Nữ). Hai người không chọn trùng nhau được. Phòng luôn **1 Nam + 1 Nữ** (cần đủ Lưỡi Đạn Nặng và Khiên mới phá được Giáp Điện): chọn nhân vật trùng giới với người ấy thì nhân vật của người ấy tự đổi sang bản khác giới cùng kiểu (Ếch xanh ↔ Ếch hồng, Cà chua trai ↔ Cà chua gái), hai bên đều được báo. Nút chọn nhân vật có nhãn Nam/Nữ.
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
- **Quảng cáo AdMob** (`src/ads.ts`, plugin `@capacitor-community/admob`):
  - Chỉ có quảng cáo ở màn hình **Hết mạng** (không bao giờ giữa lúc chơi, qua màn cũng không có): 2 lựa chọn — (1) xem **quảng cáo nhận thưởng** để hồi 3 mạng, chơi tiếp tại chỗ (ai trong phòng xem cũng được; **mỗi lượt chơi một màn chỉ 1 lần**, chơi lại / sang màn mới thì được lại); (2) chủ phòng **Chơi lại màn / Về sảnh** thì phải xem 1 **quảng cáo xen kẽ** trước. Không tải được quảng cáo thì vẫn cho qua, không chặn người chơi.
  - Chung: tắt nhạc/tiếng game khi đang chiếu; chặn quảng cáo người lớn (Teen). Người dùng EU/UK được hỏi đồng ý (UMP) trước. Bản web không có quảng cáo. Build thử dùng mã quảng cáo mẫu của Google: `VITE_ADS_TEST=1`. Máy Android của nhà phát triển đã đăng ký thiết bị thử (`TEST_DEVICES`).
  - Android: App ID trong `AndroidManifest.xml`; R8 cần giữ lớp Room/WorkManager (`proguard-rules.pro`), thiếu là app crash lúc mở.
  - iOS: `GADApplicationIdentifier` + `SKAdNetworkItems` trong `Info.plist`; chưa xin quyền theo dõi (ATT) nên quảng cáo trên iOS là quảng cáo không cá nhân hoá.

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
