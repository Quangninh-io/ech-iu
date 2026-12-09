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
    (43, 5, "Bấm LƯỠI lần nữa để nhổ ra. Lè lưỡi vào bông hoa để đu qua sông"),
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
levels.append(dict(name="Tán tỉnh", rows=rows_of(g), bfly=1, boss=dict(tier=1, hp=3, arena=[93, 111]), signs=[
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
levels.append(dict(name="Mập mờ", rows=rows_of(g), bfly=2, boss=dict(tier=2, hp=4, arena=[49, 75]), signs=[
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
levels.append(dict(name="Mới yêu", rows=rows_of(g), bee=2, boss=dict(tier=3, hp=5, arena=[87, 105]), signs=[
    (6, 11, "Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp"),
    (32, 11, "Nhổ người ấy lên bục, đứng lên nút để bắc cầu"),
    (57, 11, "Đứng lên nút này để bắc cầu cho người ấy"),
    (60, 11, "Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh"),
    (73, 11, "Ếch Nam: lè lưỡi nuốt cầu sét rồi bấm LƯỠI nhổ ngược vào Rắn"),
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
levels.append(dict(name="Cãi nhau", rows=rows_of(g), bee=3, boss=dict(tier=4, hp=6, arena=[83, 101]), signs=[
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
levels.append(dict(name="Thấu hiểu", rows=rows_of(g), bfly=3, boss=dict(tier=5, hp=7, arena=[55, 75]), signs=[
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
put(g, 88, 11, 'S')
fill(g, 94, 94, 0, 11, 'Z')
fill(g, 97, 98, 10, 11, 'E')
for x, y in ((11, 10), (15, 10), (29, 10), (33, 10), (37, 10), (48, 8), (53, 8), (58, 8), (72, 9), (82, 9)):
    put(g, x, y, '*')
levels.append(dict(name="Làm lành", rows=rows_of(g), bee=4, boss=dict(tier=6, hp=8, arena=[68, 93]), signs=[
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
levels.append(dict(name="Đồng hành", rows=rows_of(g), bfly=4, boss=dict(tier=7, hp=10, arena=[108, 142], trig=118), signs=[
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
levels.append(dict(name="Về nhà", rows=rows_of(g), bee=5, boss=dict(tier=8, hp=12, arena=[51, 87]), signs=[
    (5, 11, "Chặng cuối rồi, cố lên hai bạn ơi"),
    (9, 11, "Nhảy lên rồi lè lưỡi vào hoa để đu qua sông"),
    (22, 11, "Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên"),
    (48, 11, "Trận cuối! Sàn nhiễm điện thì đu hoa hoặc đứng trên lá sen"),
    (90, 11, "Nhà của hai bạn đây rồi"),
]))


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
    out.append("// b Tiểu Tam Ong, m Tiểu Tam Bướm, S Rắn Điện (nhiều S = các chỗ Rắn lặn qua lại),")
    out.append("// U Bọ Cánh Cứng, O Bong Bóng Khí, D Đom Đóm Cách Điện.")
    out.append("// File này sinh bằng script (scripts/genlevels.py); sửa ở đó rồi chạy lại cho tiện.")
    out.append("")
    out.append("/** tier: 1–7 = Rắn cấp 1–7, 8 = Final Boss 3 pha. arena: cột ô đầu/cuối phòng Rắn. trig: cột ô kích hoạt (mặc định = đầu phòng) */")
    out.append("export interface BossDef { tier: number; hp: number; arena: [number, number]; trig?: number }")
    out.append("export interface LevelDef {")
    out.append("  name: string;")
    out.append("  rows: string[];")
    out.append("  signs: { x: number; y: number; t: string }[];")
    out.append("  /** kiểu tấn công của Tiểu Tam Ong (1–5) */")
    out.append("  bee?: number;")
    out.append("  /** kiểu rắc phấn của Tiểu Tam Bướm (1–4) */")
    out.append("  bfly?: number;")
    out.append("  boss?: BossDef;")
    out.append("}")
    out.append("")
    out.append("export const LEVELS: LevelDef[] = [")
    for lv in levels:
        out.append("  {")
        out.append(f"    name: {json.dumps(lv['name'], ensure_ascii=False)},")
        for k in ('bee', 'bfly'):
            if k in lv:
                out.append(f"    {k}: {lv[k]},")
        if 'boss' in lv:
            b = lv['boss']
            extra = f", trig: {b['trig']}" if 'trig' in b else ''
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
