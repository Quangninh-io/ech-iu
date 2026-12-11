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
  // biển gợi ý
  'Nút ◀ ▶ để đi, nút NHẢY để nhảy': 'Use ◀ ▶ to move and JUMP to jump',
  'Nhảy qua nước nhé, ếch không biết bơi': "Jump over the water — these frogs can't swim!",
  'Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp':
    'Too high? One of you stands still, the other jumps onto their HEAD and jumps again',
  'Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt': 'Hold TONGUE, drag to aim at your partner, release to swallow',
  'Bấm nút NHỔ để nhổ người ấy ra. Lè lưỡi vào bông hoa để đu qua sông':
    'Press SPIT to spit your partner out. Stick your tongue on a flower to swing across',
  'Cả hai cùng vào bông sen để qua màn': 'Both of you reach the lotus to clear the level',
  'Sông rộng quá, nhảy không tới': 'The river is too wide to jump',
  'Nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Swallow your partner, aim up diagonally and spit them to the other bank',
  'Đứng lên nút gỗ để bắc cầu': 'Stand on the wooden button to raise a bridge',
  'Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên': 'Tall wall: spit your partner up first, then they pull you up',
  'Lè lưỡi vào bông hoa để đu qua bãi gai': 'Stick your tongue on the flower to swing over the thorns',
  'Một bạn giữ nút, bạn kia qua cổng': 'One holds the button, the other goes through the gate',
  'Rồi giữ nút bên này cho người ấy qua': 'Then hold this button so your partner can pass',
  'Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY': 'Jump, tongue the flower, then press JUMP to let go',
  'Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp': 'Spiky ceiling! Tap JUMP quickly for a small hop',
  'Nhổ người ấy lên bục, đứng lên nút để bắc cầu': 'Spit your partner onto the ledge, then stand on the button to raise the bridge',
  'Đứng lên nút này để bắc cầu cho người ấy': 'Stand on this button to raise a bridge for your partner',
  'Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh':
    'One holds the button, the other goes through, then quickly pulls the partner across with the tongue',
  'Tường cao: đứng lên đầu nhau nhé': "High wall: stand on each other's heads",
  'Ăn 2 con ruồi được 1 viên Đạn Ruồi: bấm nút BẮN để hạ gục Ong, Bướm': 'Every 2 flies you eat give 1 Fly Bullet: press SHOOT to take down bees and butterflies',
  'Lá sen nổi trên nước: nhảy từng lá một': 'Lily pads on the water: hop from one to the next',
  'Bãi gai: nhảy trên lá sen, đừng chạm gai': "Thorn field: hop along the lily pads, don't touch the thorns",
  'Hồ rộng: lè lưỡi vào hoa mà đu qua': 'Wide pond: grab the flowers with your tongue and swing across',
  'Ván gỗ sập dưới chân: chạy thật nhanh!': 'The planks crumble under your feet: run!',
  'Ong và Bướm thỉnh thoảng bay tới: để dành Đạn Ruồi, coi chừng địa hình': 'Bees and butterflies drop by now and then: save your Fly Bullets and watch your step',
  'Cổng Đôi: chỉ mở khi cả hai cùng đứng trước cổng': 'Twin Gate: opens only when you both stand in front of it',
  'Cầu Tình Yêu: chỉ hiện khi hai bạn đi sát nhau, đừng bỏ người ấy lại': "Love Bridge: only appears while you two stay close. Don't leave your partner behind",
  'Bậc Tình Yêu trên bãi gai: nhảy cùng nhau, tách xa là bậc biến mất': 'Love Steps over thorns: jump together. Drift apart and the steps vanish',
  'Lá Tình Yêu cách quãng: nhảy cùng nhịp với người ấy': 'Spaced Love Pads: jump in step with your partner',
  'Leo bậc Tình Yêu: người lên trước phải chờ người sau': 'Climb the Love Steps: whoever goes first must wait for the other',
  'Hầm gai, sàn Tình Yêu: đi sát nhau và nhảy thấp': 'Spiky tunnel with a Love floor: stay close and keep your hops small',
  'Sông rộng, lưỡi ngắn! Nhổ người ấy sang bờ kia, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Wide river, short tongues! Spit your partner to the far bank, then JUMP across; if you fall in, they lick to fish you out',
  'Bãi gai rộng, lưỡi ngắn! Nhổ người ấy sang trước, rồi bạn NHẢY sang, rơi xuống thì người ấy lè lưỡi vớt bạn': 'Wide spike field, short tongues! Spit your partner across first, then JUMP; if you fall, they lick to fish you out',
  'Bục xa quá, nhảy không tới! Lưỡi dài hơn: nuốt người ấy, NHỔ NGANG sang bục kế tiếp, rồi người ấy lè lưỡi nuốt bạn': 'Too far to jump! Tongues are longer here: swallow your partner, SPIT them sideways onto the next platform, then they lick to swallow you',
  'Nhảy cóc: thay phiên nuốt nhau rồi nhổ sang cột / bục kế tiếp': 'Leapfrog: take turns swallowing and spitting each other onto the next pillar / platform',
  'Lá sen thưa: lấy đà chạy rồi mới nhảy': 'Sparse lily pads: get a running start before you jump',
  'Bậc ván sập trên bãi gai: nhảy liên tục, đừng dừng lại': "Crumbling steps over thorns: keep hopping, don't stop",
  'Leo bậc đá qua bãi gai, trượt chân là rơi vào gai': 'Climb the stone steps over the thorns. One slip and you fall in',
  'Đu hoa qua bãi gai, lỡ tay là rơi vào gai': 'Swing across the thorns on the flowers. Miss one and you fall in',
  'Hầm trần gai, sàn ván sập: nhảy thấp và đi thật nhanh': 'Spiky ceiling, crumbling floor: small hops and keep moving',
  'Rắn vươn cổ là sắp bắn chéo từ trên cao, thu người là sắp bắn sát đất: nhảy!':
    'Snake stretches up: bolts rain down at an angle. Snake crouches: bolts skim the floor, so jump!',
  'Chặng cuối rồi, cố lên hai bạn ơi': 'Final stretch — you two can do it!',
  'Nhổ người ấy qua sông, đứng lên nút để bắc cầu': 'Spit your partner across the river, then stand on the button to raise the bridge',
  'Đu hoa qua bãi gai': 'Swing on the flowers over the thorns',
  'Giữ nút cho nhau qua cổng': 'Hold the button for each other to get through the gate',
  'Nhà của hai bạn đây rồi': "Here's your home!",
  'Bong Bóng Khí: lỡ rơi xuống nước vẫn nổi được 3 giây': 'Air Bubble: if you fall in the water you float for 3 seconds',
  'Sông rộng quá: nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia':
    'The river is too wide: swallow your partner, aim up diagonally and spit them to the other bank',
  'Bọ Cánh Cứng đỡ giúp bạn 1 đòn': 'The Beetle takes one hit for you',
  'Tiểu Tam Ong phồng má là sắp phi kim: nhảy né! Lè lưỡi trúng Ong làm nó choáng':
    'When the Meddling Bee puffs its cheeks, a sting is coming: jump! Hit the bee with your tongue to stun it',
  'Phấn của Tiểu Tam Bướm làm đảo phím trái/phải 3 giây. Nuốt người ấy là hết mê':
    "The Meddling Butterfly's dust swaps left and right for 3 seconds. Swallowing your partner cures it",
  'Rắn Điện! Ăn Đom Đóm để miễn điện 6 giây, nhảy qua tia điện, lè lưỡi trúng đầu Rắn':
    'Volt Snake! Eat a Firefly to resist electricity for 6 s, jump over the bolts, hit its head with your tongue',
  'Đứng lên đầu nhau để lên bục, giữ nút cho người ấy qua cầu':
    "Stand on each other's heads to reach the ledge, then hold the button so your partner can cross",
  'Bạn còn lại: lè lưỡi vào hoa mà đu qua sông nhé': 'The other one: swing across the river on the flowers',
  'Lá sen trên bãi gai. Coi chừng phấn Bướm làm đảo phím!': 'Lily pads over thorns. Watch out for the butterfly dust!',
  'Rắn Điện lặn xuống rồi trồi lên đầu bên kia sau mỗi đòn': 'The Volt Snake dives and pops up on the other side after every hit',
  'Ếch Nam: lè lưỡi nuốt cầu sét rồi bấm NHỔ để nhổ ngược vào Rắn': 'Boy frog: swallow a lightning ball, then press SPIT to shoot it back at the snake',
  'Mỗi bạn một ngả: một bạn lên tầng trên, một bạn chui hang dưới': 'Split up: one of you goes up top, the other takes the tunnel below',
  'Đứng lên nút để mở cổng cho người ấy ở dưới': 'Stand on the button to open the gate for your partner below',
  'Giữ nút này để mở cổng cho người ấy ở trên': 'Hold this button to open the gate for your partner above',
  'Rắn có Giáp Điện: Ếch Nam giữ nút LƯỠI 0,7 giây rồi thả để bắn Lưỡi Đạn Nặng phá giáp':
    'The snake has Volt Armor: boy frog, hold TONGUE for 0.7 s then release for a Heavy Tongue that breaks it',
  'Hồ sâu lắm: ăn Bong Bóng Khí trước, rồi đu từ hoa này sang hoa kia': 'Deep lake: grab an Air Bubble first, then swing from flower to flower',
  'Thấy vòng đỏ dưới chân là sét sắp giáng từ trần: tránh ra mau!': 'A red ring under your feet means lightning from the ceiling: move!',
  'Cầu gỗ sập! Chạy một mạch, ai rơi thì người kia lè lưỡi nuốt cứu ngay':
    'Collapsing bridge! Keep running; if one falls, the other swallows them to the rescue',
  'Ván gỗ trên bãi gai cũng sập đó, nhảy nhanh lên': 'The planks over the thorns collapse too — hop quickly',
  'Combo Đạn Tình Yêu: Ếch Nữ bật Khiên, Ếch Nam nuốt rồi nhổ thẳng vào Rắn':
    'Love Bullet combo: the girl frog raises her Shield, the boy swallows her and spits her straight at the snake',
  'Chặng đường dài, đi cùng nhau nhé': "It's a long way — stay together",
  'Rắn Điện sẽ đuổi theo sau lưng: vừa chạy vừa quay lại bắn lưỡi!': 'The Volt Snake will chase you: keep running and turn to strike with your tongue!',
  'Nhảy lên rồi lè lưỡi vào hoa để đu qua sông': 'Jump, then tongue the flower to swing across the river',
  'Trận cuối! Sàn nhiễm điện thì đu hoa hoặc đứng trên lá sen': 'Final battle! When the floor is electrified, hang on a flower or stand on a lily pad',
};

/** Dịch chữ viết sẵn bằng tiếng Việt (tên màn, biển) */
export const tr = (vi: string) => (lang === 'vi' ? vi : EN[vi] ?? vi);

export const hasTranslation = (vi: string) => vi in EN;
