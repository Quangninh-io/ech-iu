#!/usr/bin/env python3
"""Sinh src/game/levels.ts cho 10 màn. Chạy: python3 scripts/genlevels.py src/game/levels.ts"""
import sys, json

def grid(rows, w=None, h=None):
    h = h or len(rows)
    w = w or max(len(r) for r in rows)
    g = [list((rows[i] if i < len(rows) else '').ljust(w)) for i in range(h)]
    return g

def put(g, x, y, ch):
    g[y][x] = ch

def fill(g, x0, x1, y0, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = ch

def widen(g, w):
    for r in g:
        r.extend([' '] * (w - len(r)))

def rows_of(g):
    return [''.join(r).rstrip() for r in g]

levels = []

# ---------------- 1. Làm quen (giữ nguyên) ----------------
L1 = [
    "",
    "",
    "",
    "                                                 o   o",
    "                                      *                    *  EE",
    "                                        C                     EE",
    "                                  ############     *    ############",
    "                  *    *     *    ############          ############",
    "            *                     ############          ############",
    "       *       #######   #####################          ############",
    "  A B     ############   #####################          ############",
    "######################   #####################          ############",
    "######################~~~#####################~~~~~~~~~~############",
    "######################~~~#####################~~~~~~~~~~############",
]
levels.append(dict(name="Làm quen", rows=L1, signs=[
    (6, 10, "Nút ◀ ▶ để đi, nút NHẢY để nhảy"),
    (19, 8, "Nhảy qua nước nhé, ếch không biết bơi"),
    (28, 8, "Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp"),
    (36, 5, "Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt"),
    (43, 5, "Bấm nút NHỔ để nhổ người ấy ra. Lè lưỡi vào bông hoa để đu qua sông"),
    (59, 5, "Cả hai cùng vào bông sen để qua màn"),
]))

# ---------------- 2. Thân thiết (Nhổ qua sông + Ong) ----------------
L2 = [
    "",
    "",
    "",
    "",
    "                                        *",
    "                                              *    *",
    "                                                      EE",
    "                                     C                EE",
    "               *                  ###########^^^############",
    "       *                   *      ##########################",
    "                 *             *  ##########################",
    "  A B                   p         ##########################",
    "############HHHHHHHH########################################",
    "############~~~~~~~~########################################",
    "############~~~~~~~~########################################",
]
g = grid(L2)
put(g, 27, 5, 'b')   # Tiểu Tam Ong canh bức tường 4 ô
put(g, 7, 11, 'O')   # Bong Bóng Khí trước sông
put(g, 21, 11, 'U')  # Bọ Cánh Cứng trước tường
levels.append(dict(name="Thân thiết", rows=rows_of(g), bee=1, signs=[
    (5, 11, "Bong Bóng Khí: lỡ rơi xuống nước vẫn nổi được 3 giây"),
    (9, 11, "Sông rộng quá: nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia"),
    (19, 11, "Bọ Cánh Cứng đỡ giúp bạn 1 đòn"),
    (22, 11, "Đứng lên nút gỗ để bắc cầu"),
    (26, 11, "Ăn 2 con ruồi được 1 viên Đạn Ruồi: bấm nút BẮN để hạ gục Ong, Bướm"),
    (30, 11, "Tiểu Tam Ong phồng má là sắp phi kim: nhảy né! Lè lưỡi trúng Ong làm nó choáng"),
    (32, 11, "Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên"),
]))

# ---------------- 3. Tán tỉnh (Đu hoa + Bướm + Rắn cấp 1) ----------------
L3 = [
    "                                      #",
    "                                      #",
    "                                      #",
    "                                      #",
    "                                      #             *",
    "                                      #     o",
    "                                      #                     *   *          *",
    "            o  o      o  o            #     * ##########                      EE",
    "                   *                * G       ##########                C     EE",
    "     *       *          *             G       ##########  ==  ==  ==  ##############",
    "                                      G       ##########              ##############",
    "                  ==          C   p   G  p    ##########              ##############",
    "##########                  ############################              ##############",
    "##########                  ############################~~~~~~~~~~~~~~##############",
    "##########^^^^^^^^^^^^^^^^^^############################~~~~~~~~~~~~~~##############",
    "########################################################~~~~~~~~~~~~~~##############",
]
g = grid(L3)
W3 = 120
widen(g, W3)
for r in g:
    for i,c in enumerate(r):
        if c == 'E': r[i] = ' '      # bỏ đích cũ
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
fill(g, 84, W3 - 1, 9, 15, '#')     # nối dài sàn phòng Rắn
put(g, 63, 5, 'm')                  # Bướm trên dãy lá sen
put(g, 91, 8, 'D'); put(g, 99, 8, 'D')
put(g, 106, 8, 'S')
fill(g, 112, 112, 0, 8, 'Z')
fill(g, 115, 116, 7, 8, 'E')
put(g, 88, 6, '*'); put(g, 100, 6, '*')
levels.append(dict(name="Tán tỉnh", rows=rows_of(g), bfly=1, boss=dict(tier=1, hp=6, arena=[93, 111]), signs=[
    (7, 11, "Lè lưỡi vào bông hoa để đu qua bãi gai"),
    (32, 11, "Một bạn giữ nút, bạn kia qua cổng"),
    (40, 11, "Rồi giữ nút bên này cho người ấy qua"),
    (45, 11, "Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY"),
    (55, 8, "Phấn của Tiểu Tam Bướm làm đảo phím trái/phải 3 giây. Nuốt người ấy là hết mê"),
    (90, 8, "Rắn Điện! Ăn Đom Đóm để miễn điện 6 giây, nhảy qua tia điện, lè lưỡi trúng đầu Rắn"),
]))

# ---------------- 4. Mập mờ (cầu lúc ẩn lúc hiện + Bướm + Rắn lặn) ----------------
H4 = 15
W4 = 84
g = grid([], W4, H4)
fill(g, 0, 14, 12, 14, '#')          # đất đầu màn
fill(g, 15, 22, 12, 12, 'H')         # cầu hiện khi giữ nút
fill(g, 15, 22, 13, 14, '~')
fill(g, 23, 27, 12, 14, '#')
fill(g, 28, 44, 12, 12, '^')         # bãi gai
fill(g, 28, 44, 13, 14, '#')
fill(g, 45, W4 - 1, 12, 14, '#')
fill(g, 10, 13, 9, 9, '#')           # bục treo cao 3 ô có nút
put(g, 12, 8, 'p')
put(g, 16, 6, 'o'); put(g, 20, 6, 'o')
for x in (29, 33, 37, 41):
    fill(g, x, x + 1, 10, 10, '=')
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
put(g, 6, 11, 'O')
put(g, 36, 5, 'm')
put(g, 47, 11, 'C')
put(g, 51, 11, 'D'); put(g, 64, 11, 'D')
put(g, 57, 11, 'S'); put(g, 72, 11, 'S')
fill(g, 76, 76, 0, 11, 'Z')
fill(g, 79, 80, 10, 11, 'E')
for x, y in ((8, 10), (18, 9), (25, 10), (31, 8), (35, 8), (39, 8), (43, 8), (60, 8), (68, 8)):
    put(g, x, y, '*')
levels.append(dict(name="Mập mờ", rows=rows_of(g), bfly=2, boss=dict(tier=2, hp=10, arena=[49, 75]), signs=[
    (7, 11, "Đứng lên đầu nhau để lên bục, giữ nút cho người ấy qua cầu"),
    (14, 11, "Bạn còn lại: lè lưỡi vào hoa mà đu qua sông nhé"),
    (26, 11, "Lá sen trên bãi gai. Coi chừng phấn Bướm làm đảo phím!"),
    (48, 11, "Rắn Điện lặn xuống rồi trồi lên đầu bên kia sau mỗi đòn"),
]))

# ---------------- 5. Mới yêu (Hang gai + Ong + Rắn cầu sét) ----------------
L5 = [
    "################################################################################",
    "################################################################################",
    "################################################################################",
    "################################################################################",
    "         ######################                     #########   J",
    "         ######################                     #########   J",
    "         vvvvvvvvvvvvvvvvvvvvvv     *               #########   J",
    "                                    p               #########   J",
    "             *   *   *   *        #####       *     #########   J",
    "                                                                J        *",
    "           ==  ==  ==  ==  ==                           *       J           EE",
    "  A B                            C       HHHHHHHHHHH  p      q  J     C     EE",
    "#########                      ##########^^^^^^^^^^^############################",
    "#########~~~~~~~~~~~~~~~~~~~~~~#################################################",
    "#########~~~~~~~~~~~~~~~~~~~~~~#################################################",
]
g = grid(L5)
W5 = 114
widen(g, W5)
for r in g:
    for i,c in enumerate(r):
        if c == 'E': r[i] = ' '
fill(g, 80, W5 - 1, 0, 3, '#')
fill(g, 80, W5 - 1, 12, 14, '#')
put(g, 46, 6, 'b')
put(g, 74, 11, 'U'); put(g, 86, 11, 'D')
put(g, 100, 11, 'S')
fill(g, 106, 106, 4, 11, 'Z')
fill(g, 109, 110, 10, 11, 'E')
put(g, 82, 8, '*'); put(g, 92, 8, '*')
levels.append(dict(name="Mới yêu", rows=rows_of(g), bee=2, boss=dict(tier=3, hp=15, arena=[87, 105]), signs=[
    (6, 11, "Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp"),
    (32, 11, "Nhổ người ấy lên bục, đứng lên nút để bắc cầu"),
    (57, 11, "Đứng lên nút này để bắc cầu cho người ấy"),
    (60, 11, "Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh"),
    (73, 11, "Ếch Nam: lè lưỡi nuốt cầu sét rồi bấm NHỔ để nhổ ngược vào Rắn"),
]))

# ---------------- 6. Cãi nhau (hai tầng + Ong 2 kim + Rắn Giáp Điện) ----------------
H6 = 15
W6 = 110
g = grid([], W6, H6)
fill(g, 0, W6 - 1, 12, 14, '#')
fill(g, 12, 69, 8, 9, '#')            # dải đất ngăn hai tầng
fill(g, 9, 10, 10, 10, '=')           # bậc lá sen lên tầng trên
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
# tầng dưới (hang thấp): cổng G mở khi người tầng trên giữ nút p
fill(g, 22, 22, 10, 11, 'G'); put(g, 20, 7, 'p')
fill(g, 40, 40, 10, 11, 'G'); put(g, 38, 7, 'p')
# tầng trên: cổng J mở khi người tầng dưới giữ nút q
fill(g, 30, 30, 4, 7, 'J'); put(g, 28, 11, 'q')
fill(g, 48, 48, 4, 7, 'J'); put(g, 46, 11, 'q')
put(g, 32, 7, 'C'); put(g, 50, 7, 'C')
fill(g, 35, 36, 8, 8, '^'); fill(g, 54, 55, 8, 8, '^')
put(g, 43, 3, 'b')
put(g, 25, 7, 'U'); put(g, 16, 11, 'U')
put(g, 73, 11, 'C')
put(g, 77, 11, 'U'); put(g, 85, 11, 'D')
put(g, 97, 11, 'S')
fill(g, 102, 102, 0, 11, 'Z')
fill(g, 105, 106, 10, 11, 'E')
for x, y in ((14, 5), (18, 11), (26, 11), (34, 5), (44, 11), (52, 5), (58, 11), (62, 5), (66, 11), (81, 9), (91, 9)):
    put(g, x, y, '*')
levels.append(dict(name="Cãi nhau", rows=rows_of(g), bee=3, boss=dict(tier=4, hp=20, arena=[83, 101]), signs=[
    (6, 11, "Mỗi bạn một ngả: một bạn lên tầng trên, một bạn chui hang dưới"),
    (19, 7, "Đứng lên nút để mở cổng cho người ấy ở dưới"),
    (26, 11, "Giữ nút này để mở cổng cho người ấy ở trên"),
    (75, 11, "Rắn có Giáp Điện: Ếch Nam giữ nút LƯỠI 0,7 giây rồi thả để bắn Lưỡi Đạn Nặng phá giáp"),
]))

# ---------------- 7. Thấu hiểu (hồ sâu + hoa treo + Bướm quạt + Rắn sét trần) ----------------
H7 = 16
W7 = 84
g = grid([], W7, H7)
fill(g, 0, 9, 12, 15, '#')
fill(g, 10, 38, 12, 15, '~')
fill(g, 39, W7 - 1, 12, 15, '#')
for x in (12, 16, 20, 24, 28, 32, 36):
    put(g, x, 6, 'o')
fill(g, 22, 23, 10, 10, '=')
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
put(g, 6, 11, 'O'); put(g, 22, 9, 'O')
put(g, 27, 3, 'm')
put(g, 44, 11, 'C')
fill(g, 46, W7 - 1, 0, 2, '#')        # trần phòng Rắn
put(g, 49, 11, 'D'); put(g, 59, 11, 'D')
put(g, 70, 11, 'S')
fill(g, 76, 76, 3, 11, 'Z')
fill(g, 79, 80, 10, 11, 'E')
for x, y in ((14, 8), (18, 8), (26, 8), (30, 8), (34, 8), (40, 10), (54, 8), (64, 8)):
    put(g, x, y, '*')
levels.append(dict(name="Thấu hiểu", rows=rows_of(g), bfly=3, boss=dict(tier=5, hp=25, arena=[55, 75]), signs=[
    (5, 11, "Hồ sâu lắm: ăn Bong Bóng Khí trước, rồi đu từ hoa này sang hoa kia"),
    (45, 11, "Thấy vòng đỏ dưới chân là sét sắp giáng từ trần: tránh ra mau!"),
]))

# ---------------- 8. Làm lành (cầu gỗ sập + Ong né + Rắn trườn) ----------------
H8 = 15
W8 = 101
g = grid([], W8, H8)
fill(g, 0, W8 - 1, 12, 14, '#')
fill(g, 8, 19, 12, 12, 'x'); fill(g, 8, 19, 13, 14, '~')
fill(g, 26, 39, 12, 12, 'x'); fill(g, 26, 39, 13, 14, '~')
fill(g, 46, 60, 12, 12, '^')
for x in (47, 52, 57):
    fill(g, x, x + 2, 10, 10, 'x')
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
put(g, 5, 11, 'O'); put(g, 22, 11, 'U'); put(g, 24, 11, 'O')
put(g, 32, 6, 'b')
put(g, 42, 11, 'C')
put(g, 63, 11, 'C')
put(g, 66, 11, 'U'); put(g, 76, 11, 'U')
for x in (74, 81, 88):                  # 3 con Rắn riêng biệt
    put(g, x, 11, 'S')
fill(g, 94, 94, 0, 11, 'Z')
fill(g, 97, 98, 10, 11, 'E')
for x, y in ((11, 10), (15, 10), (29, 10), (33, 10), (37, 10), (48, 8), (53, 8), (58, 8), (72, 9), (82, 9)):
    put(g, x, y, '*')
levels.append(dict(name="Làm lành", rows=rows_of(g), bee=4, bfly=3, swarm=14, boss=dict(tier=6, hp=12, count=3, arena=[68, 93]), signs=[
    (6, 11, "Cầu gỗ sập! Chạy một mạch, ai rơi thì người kia lè lưỡi nuốt cứu ngay"),
    (44, 11, "Ván gỗ trên bãi gai cũng sập đó, nhảy nhanh lên"),
    (64, 11, "Combo Đạn Tình Yêu: Ếch Nữ bật Khiên, Ếch Nam nuốt rồi nhổ thẳng vào Rắn"),
]))

# ---------------- 9. Đồng hành (Về nhà cũ + Bướm đón đầu + Rắn truy đuổi) ----------------
L9 = [
    "                                                                 #",
    "                                                                 #",
    "                                                                 #",
    "                                                                 #      *",
    "                                                                 #",
    "                                                                 #        C         *       *       *  EE",
    "                                           o   o   o   o       * G   ###########                       EE",
    "               *         *           *                           G   ###########                       EE",
    "                                                                 G   ###########  ==  ==  ==  ==##############",
    "                                 C q         *       *       C p G p ###########                ##############",
    "      *    ##########KKKKKKKK############                  #####################                ##############",
    "           ##########        ############       ==         #####################                ##############",
    "  A B      ##########        ############                  #####################                ##############",
    "#####################        ############                  #####################                ##############",
    "#####################        ############                  #####################~~~~~~~~~~~~~~~~##############",
    "#####################~~~~~~~~############^^^^^^^^^^^^^^^^^^#####################~~~~~~~~~~~~~~~~##############",
    "#####################~~~~~~~~###################################################~~~~~~~~~~~~~~~~##############",
]
g = grid(L9)
W9 = 152
widen(g, W9)
for r in g:
    for i,c in enumerate(r):
        if c == 'E': r[i] = ' '
fill(g, 97, W9 - 1, 8, 16, '#')
put(g, 88, 3, 'm')
put(g, 83, 7, 'O')
put(g, 106, 7, 'C')
put(g, 109, 7, 'U'); put(g, 120, 7, 'D'); put(g, 131, 7, 'D')
put(g, 112, 7, 'S')
put(g, 125, 8, '^'); put(g, 136, 8, '^')
fill(g, 143, 143, 0, 7, 'Z')
fill(g, 147, 148, 6, 7, 'E')
for x, y in ((118, 5), (128, 5), (139, 5)):
    put(g, x, y, '*')
levels.append(dict(name="Đồng hành", rows=rows_of(g), bfly=4, bee=3, swarm=13, boss=dict(tier=7, hp=38, arena=[108, 142], trig=118), signs=[
    (9, 12, "Tường cao: đứng lên đầu nhau nhé"),
    (5, 12, "Chặng đường dài, đi cùng nhau nhé"),
    (18, 9, "Nhổ người ấy qua sông, đứng lên nút để bắc cầu"),
    (39, 9, "Đu hoa qua bãi gai"),
    (62, 9, "Giữ nút cho nhau qua cổng"),
    (108, 7, "Rắn Điện sẽ đuổi theo sau lưng: vừa chạy vừa quay lại bắn lưỡi!"),
]))

# ---------------- 10. Về nhà (Ong tinh nhuệ + Final Boss 3 pha) ----------------
H10 = 16
W10 = 96
g = grid([], W10, H10)
fill(g, 0, W10 - 1, 12, 15, '#')
fill(g, 10, 15, 12, 15, '~')
put(g, 13, 7, 'o')
fill(g, 24, 36, 8, 11, '#')            # cao nguyên 4 ô
fill(g, 38, 46, 12, 12, '^')
put(g, 40, 7, 'o'); put(g, 44, 7, 'o')
put(g, 2, 11, 'A'); put(g, 4, 11, 'B')
put(g, 6, 11, 'O'); put(g, 20, 11, 'U')
put(g, 30, 4, 'b')
put(g, 49, 11, 'C')
# phòng Rắn cuối: 2 bông hoa cao + lá sen để tránh sàn nhiễm điện
put(g, 59, 6, 'o'); put(g, 79, 6, 'o')
fill(g, 55, 56, 10, 10, '='); fill(g, 63, 64, 10, 10, '=')
fill(g, 75, 76, 10, 10, '='); fill(g, 83, 84, 10, 10, '=')
put(g, 53, 11, 'D'); put(g, 86, 11, 'D'); put(g, 57, 11, 'U'); put(g, 81, 11, 'U')
put(g, 69, 11, 'S')
fill(g, 88, 88, 0, 11, 'Z')
fill(g, 91, 92, 10, 11, 'E')
for x, y in ((8, 10), (13, 9), (19, 10), (27, 6), (33, 6), (40, 9), (44, 9)):
    put(g, x, y, '*')
levels.append(dict(name="Về nhà", rows=rows_of(g), bee=5, bfly=4, swarm=12, boss=dict(tier=8, hp=50, arena=[51, 87]), signs=[
    (5, 11, "Chặng cuối rồi, cố lên hai bạn ơi"),
    (9, 11, "Nhảy lên rồi lè lưỡi vào hoa để đu qua sông"),
    (22, 11, "Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên"),
    (48, 11, "Trận cuối! Sàn nhiễm điện thì đu hoa hoặc đứng trên lá sen"),
    (90, 11, "Nhà của hai bạn đây rồi"),
]))


# =====================================================================
#   Chặng nối dài: chèn thêm thử thách vào giữa mỗi màn (trước phòng Rắn / đích)
# =====================================================================
SIGN = dict(
    pads="Lá sen nổi trên nước: nhảy từng lá một",
    spikes="Bãi gai: nhảy trên lá sen, đừng chạm gai",
    wall3="Tường cao: đứng lên đầu nhau nhé",
    wall4="Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên",
    flowers="Hồ rộng: lè lưỡi vào hoa mà đu qua",
    crumble="Ván gỗ sập dưới chân: chạy thật nhanh!",
    ceilspikes="Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp",
    padsx="Lá sen thưa: lấy đà chạy rồi mới nhảy",
    xsteps="Bậc ván sập trên bãi gai: nhảy liên tục, đừng dừng lại",
    climb="Leo bậc đá qua bãi gai, trượt chân là rơi vào gai",
    flowersx="Đu hoa qua bãi gai, lỡ tay là rơi vào gai",
    ceilx="Hầm trần gai, sàn ván sập: nhảy thấp và đi thật nhanh",
    twin="Cổng Đôi: chỉ mở khi cả hai cùng đứng trước cổng",
    love="Cầu Tình Yêu: chỉ hiện khi hai bạn đi sát nhau, đừng bỏ người ấy lại",
    lovesteps="Bậc Tình Yêu trên bãi gai: nhảy cùng nhau, tách xa là bậc biến mất",
    lovegaps="Lá Tình Yêu cách quãng: nhảy cùng nhịp với người ấy",
    loveclimb="Leo bậc Tình Yêu: người lên trước phải chờ người sau",
    lovetunnel="Hầm gai, sàn Tình Yêu: đi sát nhau và nhảy thấp",
    river="Sông rộng, lưỡi ngắn! Nhổ người ấy sang bờ kia, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn",
    riverx="Bãi gai rộng, lưỡi ngắn! Nhổ người ấy sang trước, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn",
    lifts="Bục xa quá, nhảy không tới! Lưỡi dài hơn: nuốt người ấy, NHỔ NGANG sang bục kế tiếp, rồi người ấy lè lưỡi nuốt bạn",
    liftclimb="Nhảy cóc: thay phiên nuốt nhau rồi nhổ sang cột / bục kế tiếp",
)


class Seg:
    def __init__(self, H, gy, ceil=0):
        self.H, self.gy, self.ceil = H, gy, ceil
        self.g = [[' '] * 2000 for _ in range(H)]
        self.x = 0
        self.signs = []
        self.seen = set()

    def set(self, x, y, ch):
        self.g[y][x] = ch

    def ground(self, x):
        for y in range(self.gy, self.H):
            self.g[y][x] = '#'
        for y in range(self.ceil):
            self.g[y][x] = '#'

    def pit(self, x):
        for y in range(self.ceil):
            self.g[y][x] = '#'
        for y in range(self.gy + 1, self.H):
            self.g[y][x] = '~'

    def flat(self, n, cp=False, item=None, fly=False):
        for i in range(n):
            self.ground(self.x + i)
        if cp:
            self.set(self.x + 1, self.gy - 1, 'C')
        if item:
            self.set(self.x + n - 1, self.gy - 1, item)
        if fly:
            self.set(self.x + n // 2, self.gy - 3, '*')
        self.x += n

    def sign(self, kind):
        if kind in self.seen:
            return
        self.seen.add(kind)
        self.signs.append((self.x - 1, self.gy - 1, SIGN[kind]))

    # ---- các kiểu chặng; trả về (x đầu, x cuối) ----
    def pads(self, n, gap=2, pw=2):
        x0, w = self.x, gap + n * (pw + gap)
        for i in range(w):
            self.pit(x0 + i)
        for i in range(n):
            px = x0 + gap + (pw + gap) * i
            for j in range(pw):
                self.set(px + j, self.gy, '=')
            self.set(px, self.gy - 2, '*')
        self.x += w
        return x0, self.x - 1

    def padsx(self, n, pw=2):
        """lá sen cách 3 ô (gần hết tầm nhảy)"""
        return self.pads(n, 3, pw)

    def spikefloor(self, x0, w):
        for i in range(w):
            self.ground(x0 + i)
            self.set(x0 + i, self.gy, '^')

    def xsteps(self, n):
        """ván sập 2 ô, cao thấp xen kẽ, bên dưới là gai"""
        x0, w = self.x, 4 * n + 1
        self.spikefloor(x0, w)
        for i in range(n):
            px = x0 + 1 + 4 * i
            y = self.gy - (2 if i % 2 == 0 else 3)
            self.set(px, y, 'x'); self.set(px + 1, y, 'x')
            self.set(px, y - 2, '*')
        self.x += w
        return x0, self.x - 1

    def climb(self, n):
        """bậc đá cao dần rồi thấp dần (mỗi bậc chênh 2 ô, cách nhau 2 ô gai)"""
        hs = [2, 4, 6, 4, 2, 4, 2][:n]
        x0, w = self.x, 2 + 4 * n
        self.spikefloor(x0, w)
        for i, h in enumerate(hs):
            px = x0 + 2 + 4 * i
            for j in (px, px + 1):
                for y in range(self.gy - h, self.gy + 1):
                    self.set(j, y, '#')
            self.set(px, self.gy - h - 2, '*')
        # bậc cuối cách đất 2 ô gai rồi tới đất
        self.x += w
        return x0, self.x - 1

    def flowersx(self, n):
        """đu hoa, bên dưới là bãi gai thay vì nước"""
        x0, w = self.x, 4 * n + 1
        self.spikefloor(x0, w)
        for i in range(n):
            self.set(x0 + 2 + 4 * i, self.gy - 6, 'o')
            self.set(x0 + 4 + 4 * i, self.gy - 4, '*')
        self.x += w
        return x0, self.x - 1

    def spikes(self, n):
        x0 = self.x
        for i in range(n):
            self.ground(x0 + i)
            self.set(x0 + i, self.gy, '^')
        i = 0
        while 2 + 4 * i <= n - 2:
            px = x0 + 1 + 4 * i
            self.set(px, self.gy - 2, '='); self.set(px + 1, self.gy - 2, '=')
            self.set(px, self.gy - 4, '*')
            i += 1
        self.x += n
        return x0, self.x - 1

    def wall(self, h):
        x0 = self.x
        for i in range(2):
            self.ground(x0 + i)
            for y in range(self.gy - h, self.gy):
                self.set(x0 + i, y, '#')
        self.set(x0, self.gy - h - 2, '*')
        self.x += 2
        return x0, self.x - 1

    def flowers(self, n):
        x0, w = self.x, 4 * n + 1
        for i in range(w):
            self.pit(x0 + i)
        for i in range(n):
            self.set(x0 + 2 + 4 * i, self.gy - 6, 'o')
            self.set(x0 + 4 + 4 * i, self.gy - 4, '*')
        self.x += w
        return x0, self.x - 1

    def crumble(self, n):
        x0 = self.x
        for i in range(n):
            self.pit(x0 + i)
            self.set(x0 + i, self.gy, 'x')
        for i in range(2, n - 1, 4):
            self.set(x0 + i, self.gy - 2, '*')
        self.x += n
        return x0, self.x - 1

    def ceilspikes(self, n, crumble=False):
        x0 = self.x
        for i in range(n):
            self.ground(x0 + i)
            self.set(x0 + i, self.gy - 6, '#'); self.set(x0 + i, self.gy - 5, '#')
            self.set(x0 + i, self.gy - 4, 'v')
        for a in range(3, n - 3, 5):
            for i in (a, a + 1):
                self.pit(x0 + i)
                self.set(x0 + i, self.gy, ' ')
        if crumble:
            # sàn giữa các hố cũng là ván sập trên nước
            for i in range(1, n - 1):
                if self.g[self.gy][x0 + i] == '#':
                    self.pit(x0 + i)
                    self.set(x0 + i, self.gy, 'x')
        self.x += n
        return x0, self.x - 1

    # ---- chướng ngại phải đi cùng nhau (màn 6+) ----
    def twin(self, _=0):
        """Cổng Đôi cao hết màn: chỉ mở khi cả hai cùng đứng trước cổng"""
        x0 = self.x
        for i in range(4):
            self.ground(x0 + i)
        for y in range(self.ceil, self.gy):
            self.set(x0 + 2, y, 'Y')
        self.x += 4
        return x0, self.x - 1

    def love(self, n):
        """Cầu Tình Yêu bắc qua hồ: chỉ hiện khi hai ếch đi sát nhau"""
        x0 = self.x
        for i in range(n):
            self.pit(x0 + i)
            self.set(x0 + i, self.gy, 'L')
        for i in range(2, n - 1, 4):
            self.set(x0 + i, self.gy - 2, '*')
        self.x += n
        return x0, self.x - 1

    def lovesteps(self, n):
        """bậc Tình Yêu cao thấp xen kẽ trên bãi gai"""
        x0, w = self.x, 4 * n + 1
        self.spikefloor(x0, w)
        for i in range(n):
            px = x0 + 1 + 4 * i
            y = self.gy - (2 if i % 2 == 0 else 3)
            self.set(px, y, 'L'); self.set(px + 1, y, 'L')
            self.set(px, y - 2, '*')
        self.x += w
        return x0, self.x - 1

    def lovegaps(self, n):
        """lá Tình Yêu rộng 3 ô, cách nhau 2 ô nước"""
        x0, w = self.x, 2 + 5 * n
        for i in range(w):
            self.pit(x0 + i)
        for i in range(n):
            px = x0 + 2 + 5 * i
            for j in range(3):
                self.set(px + j, self.gy, 'L')
            self.set(px + 1, self.gy - 2, '*')
        self.x += w
        return x0, self.x - 1

    def loveclimb(self, n):
        """bậc Tình Yêu (dày 1 ô) cao dần rồi thấp dần trên bãi gai"""
        hs = [2, 4, 6, 4, 2, 4, 6, 4, 2][:n]
        x0, w = self.x, 2 + 4 * n
        self.spikefloor(x0, w)
        for i, h in enumerate(hs):
            px = x0 + 2 + 4 * i
            self.set(px, self.gy - h, 'L'); self.set(px + 1, self.gy - h, 'L')
            self.set(px, self.gy - h - 2, '*')
        self.x += w
        return x0, self.x - 1

    def lovetunnel(self, n):
        """hầm trần gai, sàn toàn là Cầu Tình Yêu trên nước"""
        x0 = self.x
        for i in range(n):
            self.pit(x0 + i)
            self.set(x0 + i, self.gy, 'L')
            self.set(x0 + i, self.gy - 6, '#'); self.set(x0 + i, self.gy - 5, '#')
            self.set(x0 + i, self.gy - 4, 'v')
        self.x += n
        return x0, self.x - 1

    # ---- bục di chuyển lên xuống (màn 7+) ----
    def lift(self, x, rt, rb, ph):
        ch = 'M' if ph == 0 else 'W'
        self.set(x, rt, ch); self.set(x + 1, rt, ch)
        self.set(x, rb, ':')

    # ---- bắt buộc nuốt / nhổ / kéo lưỡi (từ màn 1) ----
    def river(self, n=6, spiky=False):
        """sông (hoặc bãi gai) rộng 6 ô, không lá sen / hoa: xa hơn tầm nhảy (kể cả đứng mép),
        vừa tầm lưỡi → phải nuốt người ấy, nhổ sang bờ kia, rồi người ấy lè lưỡi kéo mình sang"""
        x0 = self.x
        if spiky:
            self.spikefloor(x0, n)
        else:
            for i in range(n):
                self.pit(x0 + i)
        self.set(x0 + n // 2, self.gy - 4, '*')
        self.x += n
        return x0, self.x - 1

    def riverx(self, n=6):
        return self.river(n, True)

    # Vùng bục: bục cách nhau 5 ô (xa hơn tầm nhảy) → bắt buộc lè lưỡi kéo nhau "nhảy cóc" qua từng bục
    TUG_GAP = 5

    def lifts(self, n, amp=3, spiky=False):
        """dãy bục rộng 2 ô, cách nhau 5 ô; bục cạnh nhau chạy ngược nhịp; dưới là nước hoặc gai"""
        G = self.TUG_GAP
        x0, w = self.x, G + (G + 2) * n
        if spiky:
            self.spikefloor(x0, w)
            rb = self.gy - 1
        else:
            for i in range(w):
                self.pit(x0 + i)
            rb = self.gy
        for i in range(n):
            px = x0 + G + (G + 2) * i
            self.lift(px, rb - amp, rb, i % 2)
            if i % 2 == 0:
                self.set(px, rb - amp - 2, '*')
        self.x += w
        return x0, self.x - 1

    def liftclimb(self, n, _=0):
        """bãi gai: bục chở từ sát gai lên ngang đỉnh cột đá cao 6 ô, xen kẽ bục / cột, cách nhau 5 ô"""
        G, hgt = self.TUG_GAP, 6
        # bục / cột / bục ... luôn kết thúc bằng bục, để đất cuối chặng nằm trong vùng kéo (không bị kẹt trên cột)
        k = 2 * n + 1
        x0, w = self.x, G + (G + 2) * k
        self.spikefloor(x0, w)
        for i in range(k):
            px = x0 + G + (G + 2) * i
            if i % 2 == 0:
                self.lift(px, self.gy - hgt, self.gy - 1, (i // 2) % 2)
            else:
                for j in (px, px + 1):
                    for y in range(self.gy - hgt, self.gy + 1):
                        self.set(j, y, '#')
                self.set(px, self.gy - hgt - 2, '*')
        self.x += w
        return x0, self.x - 1

    def ceilx(self, n):
        return self.ceilspikes(n, True)

    def build(self, pieces):
        """pieces: [(kiểu, tham số, kẻ địch 'b'/'m'/None, vật phẩm trước chặng)]"""
        for i, (kind, arg, foe, item) in enumerate(pieces):
            self.flat(3, cp=(i % 2 == 0), item=item, fly=(i % 2 == 1))
            key = kind + (str(arg) if kind == 'wall' else '')
            self.sign(key)
            a, b = getattr(self, kind)(*(arg if isinstance(arg, tuple) else (arg,)))
            if foe:
                x, y = (a + b) // 2, self.gy - (6 if foe == 'b' else 7)
                while y > 1 and self.g[y][x] != ' ':
                    y -= 1
                assert y >= 1 and self.g[y][x] == ' ', (kind, x, y, self.g[y][x])
                self.set(x, y, foe)
        self.flat(3)


def extend(lv, at, gy, pieces, ceil=0, extra_signs=()):
    rows = [list(r) for r in lv['rows']]
    H = len(rows)
    W = max(len(r) for r in rows)
    for r in rows:
        r.extend([' '] * (W - len(r)))
    for x in (at - 1, at):
        assert rows[gy][x] == '#' and rows[gy - 1][x] == ' ', (lv['name'], x, rows[gy][x], rows[gy - 1][x])
    s = Seg(H, gy, ceil)
    s.build(pieces)
    w = s.x
    for y in range(H):
        rows[y][at:at] = s.g[y][:w]
    lv['rows'] = [''.join(r).rstrip() for r in rows]
    sh = lambda x: x + w if x >= at else x
    lv['signs'] = [(sh(x), y, t) for x, y, t in lv['signs']] + [(at + x, y, t) for x, y, t in s.signs] + [
        (at + x, y, t) for x, y, t in extra_signs]
    if 'boss' in lv:
        b = lv['boss']
        b['arena'] = [sh(b['arena'][0]), sh(b['arena'][1])]
        if 'trig' in b:
            b['trig'] = sh(b['trig'])


L = {lv['name']: lv for lv in levels}
# Từ màn 1: chặng BẮT BUỘC tương tác — sông rộng 6 ô (nuốt → nhổ sang → kéo lưỡi sang),
# tường 4 ô (nhổ lên → kéo lên); màn sau nhiều hơn, từ màn 3 có bãi gai rộng.
extend(L["Làm quen"], 58, 6, [('pads', 2, None, None), ('wall', 3, None, None), ('river', 6, None, None), ('wall', 4, None, None)])
extend(L["Thân thiết"], 29, 12, [('pads', 3, None, 'O'), ('river', 6, None, None), ('wall', 3, None, None), ('spikes', 10, 'b', 'U'),
                                  ('wall', 4, None, None)])
extend(L["Tán tỉnh"], 43, 12, [('flowers', 2, None, 'O'), ('river', 6, None, None), ('spikes', 10, 'm', None), ('wall', 4, None, None),
                                ('riverx', 6, None, None), ('wall', 3, None, None)])
extend(L["Mập mờ"], 46, 12, [('pads', 3, 'm', 'O'), ('river', 6, None, None), ('flowers', 2, None, None), ('spikes', 10, None, 'U'),
                              ('riverx', 6, None, None), ('pads', 3, None, None), ('spikes', 10, None, None), ('wall', 4, None, None),
                              ('river', 6, None, None)])
# Từ màn 5: chướng ngại bắt hai bạn đi cùng nhau, khó dần và dài dần theo màn.
#   màn 5–6: Cầu Tình Yêu, Cổng Đôi, Bậc Tình Yêu
#   màn 7  : + Lá Tình Yêu cách quãng
#   màn 8–10: + Leo bậc Tình Yêu, Hầm gai sàn Tình Yêu; cầu dài hơn, nhiều Cổng Đôi hơn
# Cuối chặng luôn là Cổng Đôi trước phòng Rắn.
N = None
extend(L["Mới yêu"], 72, 12, [('ceilspikes', 12, N, N), ('river', 6, N, N), ('pads', 3, 'b', 'O'), ('love', 8, N, N), ('wall', 4, N, N),
                              ('riverx', 6, N, N), ('wall', 3, N, 'U'),
                              ('spikes', 10, N, N), ('lifts', (3, 2, True), N, N), ('xsteps', 4, N, N), ('padsx', 3, N, 'O'),
                              ('lovesteps', 4, N, N), ('lifts', (4, 2), N, N), ('spikes', 12, 'b', N), ('crumble', 10, N, N),
                              ('twin', 0, N, N)], ceil=4)
extend(L["Cãi nhau"], 71, 12, [('spikes', 14, 'b', 'U'), ('riverx', 6, N, N), ('flowers', 2, N, 'O'), ('love', 10, N, N),
                               ('river', 6, N, N), ('pads', 3, N, N),
                               ('lovesteps', 3, N, N), ('wall', 4, N, N), ('crumble', 8, N, N), ('twin', 0, N, N),
                               ('love', 12, N, N), ('lifts', 3, N, N), ('xsteps', 4, N, N), ('liftclimb', 1, N, N),
                               ('padsx', 4, N, 'O'), ('lovegaps', 3, N, N), ('lifts', (4, 3, True), N, N), ('flowersx', 3, N, N),
                               ('climb', 3, 'm', N), ('twin', 0, N, N)])
extend(L["Thấu hiểu"], 42, 12, [('flowers', 3, N, 'O'), ('river', 6, N, N), ('lifts', 3, N, N), ('crumble', 8, N, N),
                                ('riverx', 6, N, N), ('love', 12, N, N),
                                ('twin', 0, N, N), ('lovesteps', 4, N, N), ('spikes', 14, 'm', 'U'), ('lovegaps', 3, N, N),
                                ('lifts', (4, 3, True), N, N), ('wall', 3, N, N), ('ceilspikes', 12, N, N), ('love', 14, N, N),
                                ('pads', 4, N, 'O'), ('lovesteps', 4, N, N), ('liftclimb', 2, N, N), ('xsteps', 5, 'b', N),
                                ('lifts', (5, 3, True), N, N), ('padsx', (4, 1), N, 'U'), ('loveclimb', 5, N, N),
                                ('liftclimb', 2, N, N), ('ceilx', 15, N, N), ('twin', 0, N, N)])
SWARM = "Ong và Bướm thỉnh thoảng bay tới: để dành Đạn Ruồi, coi chừng địa hình"
STRETCH = "Rắn vươn cổ là sắp bắn chéo từ trên cao, thu người là sắp bắn sát đất: nhảy!"
extend(L["Làm lành"], 62, 12, [('crumble', 14, N, 'O'), ('riverx', 6, N, N), ('lifts', (4, 3, True), N, N), ('xsteps', 4, N, N),
                                ('river', 6, N, N),
                                ('lovesteps', 4, N, N), ('padsx', 4, N, 'O'), ('liftclimb', 2, N, N), ('lovegaps', 4, N, N),
                                ('flowersx', 3, N, N), ('twin', 0, N, N), ('climb', 3, 'b', N), ('loveclimb', 3, N, N),
                                ('lifts', (5, 3), N, 'U'), ('ceilx', 17, N, N), ('love', 16, N, N), ('wall', 4, N, N),
                                ('liftclimb', 3, N, N), ('lovetunnel', 10, N, N), ('lifts', (5, 3, True), N, 'O'),
                                ('climb', 5, 'b', N), ('padsx', (5, 1), N, N), ('liftclimb', 3, N, N), ('lovegaps', 5, N, N),
                                ('xsteps', 5, 'm', N), ('twin', 0, N, N)],
       extra_signs=[(0, 11, SWARM)])
extend(L["Đồng hành"], 102, 8, [('flowers', 4, N, 'O'), ('river', 6, N, N), ('lifts', (5, 3, True), N, N), ('twin', 0, N, N),
                                 ('riverx', 6, N, N), ('xsteps', 5, N, N),
                                 ('climb', 3, N, 'U'), ('liftclimb', 3, N, N), ('lovesteps', 5, N, N), ('padsx', 4, 'm', 'O'),
                                 ('lovegaps', 5, N, N), ('lifts', (5, 3), N, N), ('ceilx', 17, N, N), ('loveclimb', 5, N, N),
                                 ('twin', 0, N, N), ('flowersx', 3, N, N), ('liftclimb', (3, 2), N, N), ('lovetunnel', 14, N, N),
                                 ('love', 18, N, N), ('crumble', 14, N, N), ('lifts', (6, 3, True), N, N), ('wall', 4, N, N),
                                 ('climb', 5, 'b', 'O'), ('liftclimb', 3, N, N), ('padsx', (5, 1), N, N), ('lifts', (6, 3, True), N, 'U'),
                                 ('xsteps', 6, 'm', N), ('loveclimb', 5, N, N), ('twin', 0, N, N)])
extend(L["Về nhà"], 48, 12, [('crumble', 16, N, 'O'), ('riverx', 6, N, N), ('lifts', (6, 3, True), N, N), ('love', 18, N, N),
                              ('river', 6, N, N), ('flowersx', 4, N, N), ('riverx', 6, N, N),
                              ('xsteps', 5, 'm', N), ('liftclimb', (3, 2), N, N), ('twin', 0, N, N), ('padsx', (5, 1), N, 'O'),
                              ('lovesteps', 6, N, N), ('lifts', (6, 3), N, N), ('lovegaps', 6, N, N), ('climb', 5, N, 'U'),
                              ('loveclimb', 7, N, N), ('liftclimb', (4, 2), N, N), ('twin', 0, N, N), ('ceilx', 22, N, N),
                              ('lovetunnel', 18, N, N), ('lifts', (7, 3, True), N, 'U'), ('wall', 4, N, N), ('xsteps', 4, N, N),
                              ('love', 20, N, N), ('lovesteps', 6, N, N), ('lifts', (7, 3, True), N, 'O'), ('liftclimb', 4, N, N),
                              ('padsx', (6, 1), 'b', N), ('climb', 5, N, 'U'), ('xsteps', 6, 'm', N), ('ceilx', 20, N, N),
                              ('liftclimb', 4, N, N), ('lovegaps', 6, N, N), ('twin', 0, N, N)])
# chu kỳ bục lên xuống (giây): màn sau nhanh hơn (bục có từ màn 5)
for name, per in (("Mới yêu", 3.8), ("Cãi nhau", 3.7), ("Thấu hiểu", 3.5), ("Làm lành", 3.2), ("Đồng hành", 3.0), ("Về nhà", 2.8)):
    L[name]['lift'] = per
# lời nhắc Rắn vươn/thu cổ ở phòng Rắn màn 8–10
for name in ("Làm lành", "Đồng hành", "Về nhà"):
    lv = L[name]
    a = lv['boss']['arena'][0]
    gy = 12 if name != "Đồng hành" else 8
    lv['signs'].append((a - 2, gy - 1, STRETCH))


def check(lv):
    rows = lv['rows']
    txt = '\n'.join(rows)
    for ch in 'ABE':
        assert ch in txt, (lv['name'], ch)
    w = max(len(r) for r in rows)
    print(f"== {lv['name']}  {w}x{len(rows)}")
    print('    ' + ''.join(str((i // 10) % 10) for i in range(w)))
    print('    ' + ''.join(str(i % 10) for i in range(w)))
    for i, r in enumerate(rows):
        print(f"{i:3d} {r}")


def ts(levels):
    out = []
    out.append("// Ký hiệu: # đất, = lá sen (đứng được từ trên), ^ gai dưới, v gai trần, ~ nước,")
    out.append("// o bông hoa (đu lưỡi), * ruồi, C điểm hồi sinh, A/B chỗ xuất phát, E đích,")
    out.append("// p/q nút (kênh 0/1), G/J cổng (đóng khi kênh tắt), H/K cầu (hiện khi kênh bật),")
    out.append("// x ván gỗ sập, Z hàng rào điện (mở khi hạ được Rắn),")
    out.append("// M/W bục di chuyển ở điểm cao nhất (W chạy ngược nhịp M), ':' cùng cột bên dưới = điểm thấp nhất,")
    out.append("// Y Cổng Đôi (mở khi cả hai cùng đứng trước cổng), L Cầu Tình Yêu (hiện khi hai ếch đi sát nhau),")
    out.append("// b Tiểu Tam Ong, m Tiểu Tam Bướm, S Rắn Điện (nhiều S = các chỗ Rắn lặn qua lại),")
    out.append("// U Bọ Cánh Cứng, O Bong Bóng Khí, D Đom Đóm Cách Điện.")
    out.append("// File này sinh bằng script (scripts/genlevels.py); sửa ở đó rồi chạy lại cho tiện.")
    out.append("")
    out.append("/** tier: 1–7 = Rắn cấp 1–7 (7 có 3 đầu), 8 = Final Boss 5 đầu, 3 pha. arena: cột ô đầu/cuối phòng Rắn. trig: cột ô kích hoạt (mặc định = đầu phòng) */")
    out.append("export interface BossDef { tier: number; hp: number; arena: [number, number]; trig?: number; /** số con Rắn trong phòng (mỗi con `hp` máu) */ count?: number }")
    out.append("export interface LevelDef {")
    out.append("  name: string;")
    out.append("  rows: string[];")
    out.append("  signs: { x: number; y: number; t: string }[];")
    out.append("  /** kiểu tấn công của Tiểu Tam Ong (1–5) */")
    out.append("  bee?: number;")
    out.append("  /** kiểu rắc phấn của Tiểu Tam Bướm (1–4) */")
    out.append("  bfly?: number;")
    out.append("  /** màn 8+: cứ bấy nhiêu giây lại có Ong/Bướm bay tới */")
    out.append("  swarm?: number;")
    out.append("  /** màn 7+: chu kỳ (giây) của bục di chuyển lên xuống */")
    out.append("  lift?: number;")
    out.append("  boss?: BossDef;")
    out.append("}")
    out.append("")
    out.append("export const LEVELS: LevelDef[] = [")
    for lv in levels:
        out.append("  {")
        out.append(f"    name: {json.dumps(lv['name'], ensure_ascii=False)},")
        for k in ('bee', 'bfly', 'swarm', 'lift'):
            if k in lv:
                out.append(f"    {k}: {lv[k]},")
        if 'boss' in lv:
            b = lv['boss']
            extra = f", trig: {b['trig']}" if 'trig' in b else ''
            if 'count' in b:
                extra += f", count: {b['count']}"
            out.append(f"    boss: {{ tier: {b['tier']}, hp: {b['hp']}, arena: [{b['arena'][0]}, {b['arena'][1]}]{extra} }},")
        out.append("    rows: [")
        for r in lv['rows']:
            out.append(f"      {json.dumps(r, ensure_ascii=False)},")
        out.append("    ],")
        out.append("    signs: [")
        for x, y, t in lv['signs']:
            out.append(f"      {{ x: {x}, y: {y}, t: {json.dumps(t, ensure_ascii=False)} }},")
        out.append("    ],")
        out.append("  },")
    out.append("];")
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    for lv in levels:
        check(lv)
    if len(sys.argv) > 1:
        open(sys.argv[1], 'w').write(ts(levels))
