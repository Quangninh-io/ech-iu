/**
 * Quảng cáo AdMob — chỉ trong app Android/iOS, bản web không có.
 * Chỉ ở màn hình "Hết mạng", không bao giờ giữa lúc đang chơi:
 * quảng cáo nhận thưởng để hồi mạng (mỗi lượt chơi màn 1 lần), quảng cáo xen kẽ khi chơi lại / về sảnh.
 */
import { AdMob, InterstitialAdPluginEvents, MaxAdContentRating, RewardAdPluginEvents } from '@capacitor-community/admob';
import { isNative, platform } from './native';
import { audio } from './game/audio';

const IDS = {
  android: 'ca-app-pub-8815134751595743/6159468135',
  ios: 'ca-app-pub-8815134751595743/4268189002',
};
/** quảng cáo nhận thưởng: hết mạng → xem để hồi mạng */
const REWARD_IDS = {
  android: 'ca-app-pub-8815134751595743/8767274008',
  ios: 'ca-app-pub-8815134751595743/9398984346',
};
/** mã quảng cáo mẫu của Google (luôn có quảng cáo, không tính tiền) — dùng khi build thử: VITE_ADS_TEST=1 */
const TEST_IDS = {
  android: 'ca-app-pub-3940256099942544/1033173712',
  ios: 'ca-app-pub-3940256099942544/4411468910',
};
const TEST_REWARD_IDS = {
  android: 'ca-app-pub-3940256099942544/5224354917',
  ios: 'ca-app-pub-3940256099942544/1712485313',
};
const TESTING = import.meta.env.DEV || import.meta.env.VITE_ADS_TEST === '1';
/** máy của nhà phát triển: luôn nhận quảng cáo thử (bấm nhầm cũng không bị AdMob phạt) */
const TEST_DEVICES: string[] = [
  '3FF86B1433A807E4086661778085254C', // Android của nhà phát triển (Samsung)
];


const enabled = isNative && (platform === 'android' || platform === 'ios');
let ready = false;
let loading = false;
let showing = false;

const adId = () => (TESTING ? TEST_IDS : IDS)[platform as 'android' | 'ios'];
const rewardId = () => (TESTING ? TEST_REWARD_IDS : REWARD_IDS)[platform as 'android' | 'ios'];

/** Có quảng cáo nhận thưởng không (chỉ app Android/iOS; bản web không có) */
export const rewardedAvailable = enabled;

let rReady = false;
let rLoading = false;
let initialized = false;
/** chờ quảng cáo đang chiếu đóng lại */
let interDone: (() => void) | null = null;
let rewardDone: (() => void) | null = null;
let rewardEarned = false;

async function loadReward() {
  if (!enabled || !initialized || rReady || rLoading) return;
  rLoading = true;
  try {
    await AdMob.prepareRewardVideoAd({ adId: rewardId(), isTesting: TESTING });
    rReady = true;
  } catch (e) {
    console.warn('reward load failed', e);
    setTimeout(loadReward, 60_000);
  } finally {
    rLoading = false;
  }
}

/** đợi tới khi cond() đúng, tối đa ms */
async function waitFor(cond: () => boolean, ms: number) {
  const t0 = Date.now();
  while (!cond() && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 200));
  return cond();
}

async function load() {
  if (!enabled || ready || loading) return;
  loading = true;
  try {
    await AdMob.prepareInterstitial({ adId: adId(), isTesting: TESTING });
    ready = true;
  } catch (e) {
    console.warn('ad load failed', e);
    // thử lại sau (mạng yếu / chưa có quảng cáo)
    setTimeout(load, 60_000);
  } finally {
    loading = false;
  }
}

/** Gọi 1 lần lúc mở app: xin đồng ý quyền riêng tư (người dùng EU/UK), khởi tạo SDK, tải sẵn 1 quảng cáo */
export async function initAds() {
  if (!enabled) return;
  try {
    const info = await AdMob.requestConsentInfo();
    if (info.isConsentFormAvailable && info.status === 'REQUIRED') await AdMob.showConsentForm();
  } catch (e) {
    console.warn('consent failed', e);
  }
  try {
    await AdMob.initialize({
      testingDevices: TEST_DEVICES,
      initializeForTesting: TESTING || TEST_DEVICES.length > 0,
      // game đôi lứa cho mọi lứa tuổi: chặn quảng cáo người lớn
      maxAdContentRating: MaxAdContentRating.Teen,
    });
    await AdMob.setApplicationMuted({ muted: false }).catch(() => {});
  } catch (e) {
    console.warn('ads init failed', e);
    return;
  }
  AdMob.addListener(InterstitialAdPluginEvents.Showed, () => {
    showing = true;
    audio.setAdPlaying(true);
  });
  const done = () => {
    showing = false;
    ready = false;
    audio.setAdPlaying(false);
    interDone?.();
    load();
  };
  AdMob.addListener(InterstitialAdPluginEvents.Dismissed, done);
  AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, done);

  AdMob.addListener(RewardAdPluginEvents.Showed, () => audio.setAdPlaying(true));
  AdMob.addListener(RewardAdPluginEvents.Rewarded, () => (rewardEarned = true));
  const rDone = () => {
    rReady = false;
    audio.setAdPlaying(false);
    rewardDone?.();
    loadReward();
  };
  AdMob.addListener(RewardAdPluginEvents.Dismissed, rDone);
  AdMob.addListener(RewardAdPluginEvents.FailedToShow, rDone);
  initialized = true;
  load();
  loadReward();
}

/**
 * Hết mạng → xem quảng cáo nhận thưởng. Trả true nếu người chơi xem xong và được thưởng.
 * Chưa tải xong thì chờ tối đa vài giây; không có quảng cáo thì trả false.
 */
export async function showRewarded(): Promise<boolean> {
  if (!enabled || !initialized) return false;
  loadReward();
  if (!(await waitFor(() => rReady, 8000))) return false;
  rewardEarned = false;
  const closed = new Promise<void>((res) => (rewardDone = res));
  try {
    await AdMob.showRewardVideoAd();
  } catch {
    // có máy báo lỗi khi đóng giữa chừng: vẫn chờ sự kiện đóng bên dưới
  }
  // đợi quảng cáo đóng hẳn (tối đa 2 phút phòng khi không nhận được sự kiện)
  await Promise.race([closed, new Promise((r) => setTimeout(r, 120_000))]);
  rewardDone = null;
  return rewardEarned;
}

/**
 * Thua rồi muốn chơi lại: bắt buộc xem 1 quảng cáo xen kẽ (không tính giãn cách 3 phút).
 * Không tải được quảng cáo (mất mạng / hết quảng cáo) thì cho qua luôn, không chặn người chơi.
 */
export async function showInterstitialNow(): Promise<void> {
  if (!enabled || !initialized || showing) return;
  load();
  if (!(await waitFor(() => ready, 6000))) return;
  const closed = new Promise<void>((res) => (interDone = res));
  try {
    await AdMob.showInterstitial();
  } catch {
    ready = false;
    load();
    interDone = null;
    return;
  }
  await Promise.race([closed, new Promise((r) => setTimeout(r, 120_000))]);
  interDone = null;
}
