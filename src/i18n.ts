/** Hai ngôn ngữ: tiếng Việt và tiếng Anh. Mặc định theo ngôn ngữ của máy, đổi được ở trang chủ. */
export type Lang = 'vi' | 'en';

const KEY = 'echiu-lang';
const detect = (): Lang => {
  const saved = localStorage.getItem(KEY);
  if (saved === 'vi' || saved === 'en') return saved;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
  return langs.some((l) => l.toLowerCase().startsWith('vi')) ? 'vi' : 'en';
};

let lang: Lang = detect();

export const getLang = () => lang;

export function setLang(l: Lang) {
  lang = l;
  localStorage.setItem(KEY, l);
  applyDocLang();
}

/** Chọn câu theo ngôn ngữ đang dùng */
export const L = (vi: string, en: string) => (lang === 'vi' ? vi : en);

export const appName = () => L('Chiếc Lưỡi Thần Kỳ', 'Magic Tongue');

export function applyDocLang() {
  document.documentElement.lang = lang;
  document.title = appName();
  const rotate = document.querySelector('#rotate p');
  if (rotate) rotate.textContent = L('Xoay ngang điện thoại để chơi nhé', 'Turn your phone sideways to play');
}

/** Chữ trong màn chơi (tên màn, biển gợi ý) viết bằng tiếng Việt → bản tiếng Anh */
const EN: Record<string, string> = {
  // tên màn
  'Làm quen': 'Getting Started',
  'Nhổ qua sông': 'Spit Across the River',
  'Đu hoa': 'Flower Swing',
  'Hang gai': 'Thorn Cave',
  'Về nhà': 'Home Sweet Home',
  'Thân thiết': 'Getting Close',
  'Tán tỉnh': 'Flirting',
  'Mập mờ': "It's Complicated",
  'Mới yêu': 'New Love',
  'Cãi nhau': 'The Quarrel',
  'Thấu hiểu': 'Understanding',
  'Làm lành': 'Making Up',
  'Đồng hành': 'Side by Side',
  // biển gợi ý: một dòng, [MOVE] [JUMP] [TONGUE] [SPIT] [SHIELD] [SHOOT] hiện thành nút mẫu
  'Nút ◀ ▶ để đi, nút NHẢY để nhảy': '[MOVE] to move, [JUMP] to jump',
  'Nhảy qua nước nhé, ếch không biết bơi': '[JUMP] over the water, frogs can\'t swim!',
  'Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp': 'Too high? [JUMP] on your partner\'s head, then [JUMP] again',
  'Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt': 'Hold [TONGUE], aim at your partner, release to swallow',
  'Bấm nút NHỔ để nhổ người ấy ra. Lè lưỡi vào bông hoa để đu qua sông': '[SPIT] your partner out. [TONGUE] a flower to swing',
  'Cả hai cùng vào bông sen để qua màn': 'Both reach the lotus to finish',
  'Sông rộng quá, nhảy không tới': 'The river is too wide to jump',
  'Nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Swallow your partner, aim up diagonally, [SPIT]',
  'Đứng lên nút gỗ để bắc cầu': 'Stand on the button to raise a bridge',
  'Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên': 'High wall: [SPIT] them up, then they [TONGUE] you up',
  'Lè lưỡi vào bông hoa để đu qua bãi gai': '[TONGUE] the flower to swing over the thorns',
  'Một bạn giữ nút, bạn kia qua cổng': 'One holds the button, the other goes through',
  'Rồi giữ nút bên này cho người ấy qua': 'Hold this button so your partner can pass',
  'Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY': '[JUMP], [TONGUE] the flower, [JUMP] to let go',
  'Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp': 'Spiky ceiling! Tap [JUMP] for a small hop',
  'Nhổ người ấy lên bục, đứng lên nút để bắc cầu': '[SPIT] them onto the ledge, then stand on the button',
  'Đứng lên nút này để bắc cầu cho người ấy': 'Stand here to raise your partner\'s bridge',
  'Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh': 'One holds the button, the other passes and [TONGUE]s them across',
  'Tường cao: đứng lên đầu nhau nhé': 'High wall: [JUMP] on each other\'s heads',
  'Ăn 2 con ruồi được 1 viên Đạn Ruồi: bấm nút BẮN để hạ gục Ong, Bướm': '2 flies = 1 bullet: [SHOOT] bees and butterflies',
  'Lá sen nổi trên nước: nhảy từng lá một': '[JUMP] from pad to pad',
  'Bãi gai: nhảy trên lá sen, đừng chạm gai': '[JUMP] along the pads, mind the thorns',
  'Hồ rộng: lè lưỡi vào hoa mà đu qua': 'Wide pond: [TONGUE] the flowers and swing',
  'Ván gỗ sập dưới chân: chạy thật nhanh!': 'Crumbling planks: [MOVE] fast!',
  'Ong và Bướm thỉnh thoảng bay tới: để dành Đạn Ruồi, coi chừng địa hình': 'Bees and butterflies drop by: save your [SHOOT]',
  'Cổng Đôi: chỉ mở khi cả hai cùng đứng trước cổng': 'Twin Gate: both stand in front of it',
  'Cầu Tình Yêu: chỉ hiện khi hai bạn đi sát nhau, đừng bỏ người ấy lại': 'Love Bridge: stay close to keep it',
  'Bậc Tình Yêu trên bãi gai: nhảy cùng nhau, tách xa là bậc biến mất': 'Love Steps: [JUMP] together or they vanish',
  'Lá Tình Yêu cách quãng: nhảy cùng nhịp với người ấy': 'Love Pads: [JUMP] in step',
  'Leo bậc Tình Yêu: người lên trước phải chờ người sau': 'Love Steps up: wait for each other',
  'Hầm gai, sàn Tình Yêu: đi sát nhau và nhảy thấp': 'Spiky tunnel: stay close, tap [JUMP]',
  'Sông rộng, lưỡi ngắn! Nhổ người ấy sang bờ kia, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Wide river: [SPIT] them over, then they [TONGUE] you across',
  'Bãi gai rộng, lưỡi ngắn! Nhổ người ấy sang trước, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Wide thorns: [SPIT] them over, then they [TONGUE] you across',
  'Bục xa quá, nhảy không tới! Lưỡi dài hơn: nuốt người ấy, NHỔ NGANG sang bục kế tiếp, rồi người ấy lè lưỡi nuốt bạn': 'Far platforms: [SPIT] them across, then they [TONGUE] you over',
  'Nhảy cóc: thay phiên nuốt nhau rồi nhổ sang cột / bục kế tiếp': 'Leapfrog: take turns to swallow and [SPIT] across',
  'Lá sen thưa: lấy đà chạy rồi mới nhảy': 'Sparse pads: run with [MOVE], then [JUMP]',
  'Bậc ván sập trên bãi gai: nhảy liên tục, đừng dừng lại': 'Crumbling steps: keep [JUMP]ing',
  'Leo bậc đá qua bãi gai, trượt chân là rơi vào gai': 'Climb the stones, don\'t slip',
  'Đu hoa qua bãi gai, lỡ tay là rơi vào gai': '[TONGUE] flower to flower, don\'t miss',
  'Hầm trần gai, sàn ván sập: nhảy thấp và đi thật nhanh': 'Spiky roof, crumbling floor: tap [JUMP], keep moving',
  'Rắn vươn cổ là sắp bắn chéo từ trên cao, thu người là sắp bắn sát đất: nhảy!': 'Snake stretches: bolts from above. Crouches: low bolts, [JUMP]!',
  'Chặng cuối rồi, cố lên hai bạn ơi': 'Final stretch, you can do it!',
  'Nhổ người ấy qua sông, đứng lên nút để bắc cầu': '[SPIT] them across, then stand on the button',
  'Đu hoa qua bãi gai': '[TONGUE] the flowers to swing across',
  'Giữ nút cho nhau qua cổng': 'Hold the button for each other',
  'Nhà của hai bạn đây rồi': 'Here\'s your home!',
  'Bong Bóng Khí: lỡ rơi xuống nước vẫn nổi được 3 giây': 'Air Bubble: float 3 s in water',
  'Sông rộng quá: nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Wide river: swallow, aim up diagonally, [SPIT]',
  'Bọ Cánh Cứng đỡ giúp bạn 1 đòn': 'The Beetle takes one hit',
  'Tiểu Tam Ong phồng má là sắp phi kim: nhảy né! Lè lưỡi trúng Ong làm nó choáng': 'Bee puffs up = needle: [JUMP]! [TONGUE] stuns it',
  'Phấn của Tiểu Tam Bướm làm đảo phím trái/phải 3 giây. Nuốt người ấy là hết mê': 'Butterfly dust swaps left/right. Swallow to cure',
  'Rắn Điện! Ăn Đom Đóm để miễn điện 6 giây, nhảy qua tia điện, lè lưỡi trúng đầu Rắn': 'Volt Snake! [JUMP] the bolts, [TONGUE] its head',
  'Đứng lên đầu nhau để lên bục, giữ nút cho người ấy qua cầu': '[JUMP] on heads, then hold the button for your partner',
  'Bạn còn lại: lè lưỡi vào hoa mà đu qua sông nhé': 'The other one: [TONGUE] the flowers across',
  'Lá sen trên bãi gai. Coi chừng phấn Bướm làm đảo phím!': 'Butterfly dust swaps [MOVE]!',
  'Rắn Điện lặn xuống rồi trồi lên đầu bên kia sau mỗi đòn': 'Each hit makes the snake dive elsewhere',
  'Ếch Nam: lè lưỡi nuốt cầu sét rồi bấm NHỔ để nhổ ngược vào Rắn': 'Boy: [TONGUE] a lightning ball, [SPIT] it back',
  'Mỗi bạn một ngả: một bạn lên tầng trên, một bạn chui hang dưới': 'Split up: one above, one below',
  'Đứng lên nút để mở cổng cho người ấy ở dưới': 'Hold the button for your partner below',
  'Giữ nút này để mở cổng cho người ấy ở trên': 'Hold the button for your partner above',
  'Rắn có Giáp Điện: Ếch Nam giữ nút LƯỠI 0,7 giây rồi thả để bắn Lưỡi Đạn Nặng phá giáp': 'Volt Armor: boy holds [TONGUE] until the ring is full',
  'Hồ sâu lắm: ăn Bong Bóng Khí trước, rồi đu từ hoa này sang hoa kia': 'Deep lake: take the Bubble, [TONGUE] flower to flower',
  'Thấy vòng đỏ dưới chân là sét sắp giáng từ trần: tránh ra mau!': 'Red ring = lightning: [MOVE]!',
  'Cầu gỗ sập! Chạy một mạch, ai rơi thì người kia lè lưỡi nuốt cứu ngay': 'Collapsing bridge! [MOVE]; [TONGUE] whoever falls',
  'Ván gỗ trên bãi gai cũng sập đó, nhảy nhanh lên': 'These planks collapse too: [JUMP] quickly',
  'Combo Đạn Tình Yêu: Ếch Nữ bật Khiên, Ếch Nam nuốt rồi nhổ thẳng vào Rắn': 'Combo: girl [SHIELD], boy swallows and [SPIT]s her at it',
  'Chặng đường dài, đi cùng nhau nhé': 'A long way, stay together',
  'Rắn Điện sẽ đuổi theo sau lưng: vừa chạy vừa quay lại bắn lưỡi!': 'Three heads chase you: [MOVE], turn and [TONGUE]!',
  'Nhảy lên rồi lè lưỡi vào hoa để đu qua sông': '[JUMP], [TONGUE] the flower, swing across',
  'Trận cuối! Sàn nhiễm điện thì đu hoa hoặc đứng trên lá sen': 'Final battle! Electric floor: flower or lily pad',
};

/** Biển gợi ý trong levels.ts viết dài cho dễ đọc khi sửa màn; trong game chỉ hiện bản một dòng này */
const VI_SHORT: Record<string, string> = {
  'Nút ◀ ▶ để đi, nút NHẢY để nhảy': '[MOVE] để đi, [JUMP] để nhảy',
  'Nhảy qua nước nhé, ếch không biết bơi': '[JUMP] qua nước, ếch không biết bơi!',
  'Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp': 'Cao quá? [JUMP] lên đầu người ấy rồi [JUMP] tiếp',
  'Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt': 'Giữ [TONGUE], kéo ngắm người ấy, thả để nuốt',
  'Bấm nút NHỔ để nhổ người ấy ra. Lè lưỡi vào bông hoa để đu qua sông': '[SPIT] để nhổ người ấy ra. [TONGUE] vào hoa để đu',
  'Cả hai cùng vào bông sen để qua màn': 'Cả hai vào bông sen để qua màn',
  'Nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Nuốt người ấy, ngắm chéo lên rồi [SPIT]',
  'Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên': 'Tường cao: [SPIT] người ấy lên, rồi họ [TONGUE] kéo bạn',
  'Lè lưỡi vào bông hoa để đu qua bãi gai': '[TONGUE] vào hoa để đu qua gai',
  'Rồi giữ nút bên này cho người ấy qua': 'Giữ nút này cho người ấy qua',
  'Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY': '[JUMP] rồi [TONGUE] vào hoa, [JUMP] để buông',
  'Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp': 'Trần gai! Chạm nhanh [JUMP] để nhảy thấp',
  'Nhổ người ấy lên bục, đứng lên nút để bắc cầu': '[SPIT] người ấy lên bục, rồi đứng lên nút',
  'Đứng lên nút này để bắc cầu cho người ấy': 'Đứng lên nút để bắc cầu cho người ấy',
  'Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh': 'Một bạn giữ nút, bạn kia qua cổng rồi [TONGUE] kéo nhanh',
  'Tường cao: đứng lên đầu nhau nhé': 'Tường cao: [JUMP] lên đầu nhau nhé',
  'Ăn 2 con ruồi được 1 viên Đạn Ruồi: bấm nút BẮN để hạ gục Ong, Bướm': 'Ăn 2 ruồi = 1 viên đạn: [SHOOT] hạ Ong, Bướm',
  'Lá sen nổi trên nước: nhảy từng lá một': '[JUMP] từng lá sen một',
  'Bãi gai: nhảy trên lá sen, đừng chạm gai': '[JUMP] trên lá sen, đừng chạm gai',
  'Hồ rộng: lè lưỡi vào hoa mà đu qua': 'Hồ rộng: [TONGUE] vào hoa mà đu',
  'Ván gỗ sập dưới chân: chạy thật nhanh!': 'Ván sập: [MOVE] thật nhanh!',
  'Ong và Bướm thỉnh thoảng bay tới: để dành Đạn Ruồi, coi chừng địa hình': 'Ong, Bướm hay ghé: để dành đạn [SHOOT]',
  'Cổng Đôi: chỉ mở khi cả hai cùng đứng trước cổng': 'Cổng Đôi: cả hai cùng đứng trước cổng',
  'Cầu Tình Yêu: chỉ hiện khi hai bạn đi sát nhau, đừng bỏ người ấy lại': 'Cầu Tình Yêu: đi sát nhau mới hiện',
  'Bậc Tình Yêu trên bãi gai: nhảy cùng nhau, tách xa là bậc biến mất': 'Bậc Tình Yêu: [JUMP] cùng nhau, xa là mất',
  'Lá Tình Yêu cách quãng: nhảy cùng nhịp với người ấy': 'Lá Tình Yêu: [JUMP] cùng nhịp',
  'Leo bậc Tình Yêu: người lên trước phải chờ người sau': 'Leo bậc Tình Yêu: lên trước thì chờ nhau',
  'Hầm gai, sàn Tình Yêu: đi sát nhau và nhảy thấp': 'Hầm gai: đi sát nhau, chạm nhẹ [JUMP]',
  'Sông rộng, lưỡi ngắn! Nhổ người ấy sang bờ kia, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Sông rộng: [SPIT] người ấy sang, rồi họ [TONGUE] kéo bạn qua',
  'Bãi gai rộng, lưỡi ngắn! Nhổ người ấy sang trước, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Bãi gai rộng: [SPIT] người ấy sang, rồi họ [TONGUE] kéo bạn qua',
  'Bục xa quá, nhảy không tới! Lưỡi dài hơn: nuốt người ấy, NHỔ NGANG sang bục kế tiếp, rồi người ấy lè lưỡi nuốt bạn': 'Bục xa: [SPIT] ngang người ấy sang, rồi họ [TONGUE] nuốt bạn',
  'Nhảy cóc: thay phiên nuốt nhau rồi nhổ sang cột / bục kế tiếp': 'Nhảy cóc: thay phiên nuốt rồi [SPIT] nhau sang',
  'Lá sen thưa: lấy đà chạy rồi mới nhảy': 'Lá sen thưa: lấy đà [MOVE] rồi [JUMP]',
  'Bậc ván sập trên bãi gai: nhảy liên tục, đừng dừng lại': 'Bậc ván sập: [JUMP] liên tục, đừng dừng',
  'Leo bậc đá qua bãi gai, trượt chân là rơi vào gai': 'Leo bậc đá, trượt chân là dính gai',
  'Đu hoa qua bãi gai, lỡ tay là rơi vào gai': '[TONGUE] hoa nọ sang hoa kia, đừng lỡ tay',
  'Hầm trần gai, sàn ván sập: nhảy thấp và đi thật nhanh': 'Hầm gai, ván sập: chạm nhẹ [JUMP], đi nhanh',
  'Rắn vươn cổ là sắp bắn chéo từ trên cao, thu người là sắp bắn sát đất: nhảy!': 'Rắn vươn cổ: bắn từ trên cao. Thu người: bắn sát đất, [JUMP]!',
  'Chặng cuối rồi, cố lên hai bạn ơi': 'Chặng cuối rồi, cố lên!',
  'Nhổ người ấy qua sông, đứng lên nút để bắc cầu': '[SPIT] người ấy qua sông, rồi đứng lên nút',
  'Đu hoa qua bãi gai': '[TONGUE] vào hoa để đu qua gai',
  'Bong Bóng Khí: lỡ rơi xuống nước vẫn nổi được 3 giây': 'Bong Bóng Khí: rơi nước nổi 3 giây',
  'Sông rộng quá: nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Sông rộng: nuốt người ấy, ngắm chéo lên rồi [SPIT]',
  'Bọ Cánh Cứng đỡ giúp bạn 1 đòn': 'Bọ Cánh Cứng đỡ giúp 1 đòn',
  'Tiểu Tam Ong phồng má là sắp phi kim: nhảy né! Lè lưỡi trúng Ong làm nó choáng': 'Ong phồng má là sắp phi kim: [JUMP]! [TONGUE] làm nó choáng',
  'Phấn của Tiểu Tam Bướm làm đảo phím trái/phải 3 giây. Nuốt người ấy là hết mê': 'Phấn Bướm đảo trái/phải. Nuốt người ấy là hết',
  'Rắn Điện! Ăn Đom Đóm để miễn điện 6 giây, nhảy qua tia điện, lè lưỡi trúng đầu Rắn': 'Rắn Điện! [JUMP] qua tia điện, [TONGUE] vào đầu Rắn',
  'Đứng lên đầu nhau để lên bục, giữ nút cho người ấy qua cầu': '[JUMP] lên đầu nhau, rồi giữ nút cho người ấy',
  'Bạn còn lại: lè lưỡi vào hoa mà đu qua sông nhé': 'Bạn còn lại: [TONGUE] vào hoa mà đu',
  'Lá sen trên bãi gai. Coi chừng phấn Bướm làm đảo phím!': 'Coi chừng phấn Bướm làm đảo [MOVE]!',
  'Rắn Điện lặn xuống rồi trồi lên đầu bên kia sau mỗi đòn': 'Trúng đòn là Rắn lặn sang chỗ khác',
  'Ếch Nam: lè lưỡi nuốt cầu sét rồi bấm NHỔ để nhổ ngược vào Rắn': 'Ếch Nam: [TONGUE] nuốt cầu sét rồi [SPIT] vào Rắn',
  'Mỗi bạn một ngả: một bạn lên tầng trên, một bạn chui hang dưới': 'Mỗi bạn một ngả: người trên, người dưới',
  'Đứng lên nút để mở cổng cho người ấy ở dưới': 'Giữ nút mở cổng cho người ấy ở dưới',
  'Giữ nút này để mở cổng cho người ấy ở trên': 'Giữ nút mở cổng cho người ấy ở trên',
  'Rắn có Giáp Điện: Ếch Nam giữ nút LƯỠI 0,7 giây rồi thả để bắn Lưỡi Đạn Nặng phá giáp': 'Giáp Điện: Ếch Nam giữ [TONGUE] đủ vòng cam rồi thả',
  'Hồ sâu lắm: ăn Bong Bóng Khí trước, rồi đu từ hoa này sang hoa kia': 'Hồ sâu: ăn Bong Bóng, rồi [TONGUE] từng bông hoa',
  'Thấy vòng đỏ dưới chân là sét sắp giáng từ trần: tránh ra mau!': 'Vòng đỏ dưới chân = sét: [MOVE] ngay!',
  'Cầu gỗ sập! Chạy một mạch, ai rơi thì người kia lè lưỡi nuốt cứu ngay': 'Cầu sập! [MOVE] một mạch, ai rơi thì [TONGUE] cứu',
  'Ván gỗ trên bãi gai cũng sập đó, nhảy nhanh lên': 'Ván trên gai cũng sập: [JUMP] nhanh',
  'Combo Đạn Tình Yêu: Ếch Nữ bật Khiên, Ếch Nam nuốt rồi nhổ thẳng vào Rắn': 'Combo: Nữ bật [SHIELD], Nam nuốt rồi [SPIT] vào Rắn',
  'Chặng đường dài, đi cùng nhau nhé': 'Đường dài, đi cùng nhau nhé',
  'Rắn Điện sẽ đuổi theo sau lưng: vừa chạy vừa quay lại bắn lưỡi!': 'Rắn 3 đầu đuổi sau lưng: [MOVE] rồi quay lại [TONGUE]!',
  'Nhảy lên rồi lè lưỡi vào hoa để đu qua sông': '[JUMP] rồi [TONGUE] vào hoa để đu qua sông',
  'Trận cuối! Sàn nhiễm điện thì đu hoa hoặc đứng trên lá sen': 'Trận cuối! Sàn có điện: đu hoa hoặc đứng lá sen',
};

/** Dịch chữ viết sẵn bằng tiếng Việt (tên màn, biển) */
export const tr = (vi: string) => (lang === 'vi' ? VI_SHORT[vi] ?? vi : EN[vi] ?? vi);

export const hasTranslation = (vi: string) => vi in EN;
