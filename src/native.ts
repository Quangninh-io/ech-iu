import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { FirebaseCrashlytics } from '@capacitor-firebase/crashlytics';
import { L, appName } from './i18n';

/** Đang chạy trong app iOS/Android (Capacitor) hay trên trình duyệt */
export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform();

/** Bản web để người chưa cài app vẫn vào chơi được qua link */
export const WEB_URL = 'https://echgame-2e791.web.app';

export function initNative() {
  if (!isNative) return;
  document.body.classList.add('native', `native-${platform}`);
  StatusBar.hide().catch(() => {});
  SplashScreen.hide().catch(() => {});
  reportJsErrors();
}

/** Tách stack của lỗi JS thành từng dòng cho Crashlytics (hiểu cả kiểu Safari "fn@url:1:2" lẫn Chrome "at fn (url:1:2)") */
function frames(stack?: string) {
  if (!stack) return undefined;
  const out: { functionName?: string; fileName?: string; lineNumber?: number }[] = [];
  for (const line of stack.split('\n').slice(0, 20)) {
    const m = line.match(/^\s*(?:at\s+)?(?:(.*?)\s*[@(])?\s*(\S+?):(\d+)(?::\d+)?\)?\s*$/);
    if (m) out.push({ functionName: m[1] || '?', fileName: m[2].replace(/^.*\//, ''), lineNumber: Number(m[3]) });
  }
  return out.length ? out : undefined;
}

let reported = 0;
/** Lỗi JS không làm app tắt nhưng có thể làm game đứng: gửi lên Crashlytics để xem được (tối đa 20 lỗi mỗi lần mở) */
function reportJsErrors() {
  const send = (err: unknown, where: string) => {
    if (reported++ >= 20) return;
    const e = err instanceof Error ? err : new Error(String(err));
    FirebaseCrashlytics.recordException({
      message: `[JS ${where}] ${e.name}: ${e.message}`,
      stacktrace: frames(e.stack),
    }).catch(() => {});
  };
  window.addEventListener('error', (ev) => send(ev.error ?? `${ev.message} @${ev.filename}:${ev.lineno}`, 'error'));
  window.addEventListener('unhandledrejection', (ev) => send(ev.reason, 'promise'));
}

/** Rung khi chơi (người chơi tắt được trong Cài đặt) */
export const hapticsOn = () => localStorage.getItem('echiu-haptic') !== '0';
export const setHaptics = (on: boolean) => localStorage.setItem('echiu-haptic', on ? '1' : '0');

/** Trang chính sách / điều khoản / hỗ trợ (GitHub Pages) */
const LEGAL = 'https://quangninh-io.github.io/privacy-policy/ech-iu';
export const PRIVACY_URL = `${LEGAL}/policy.html`;
export const TERMS_URL = `${LEGAL}/terms.html`;
export const SUPPORT_URL = `${LEGAL}/support.html`;

/** Mở trang web: trong app dùng trình duyệt của hệ thống (Custom Tab / Safari), đóng lại là về game */
export function openUrl(url: string) {
  if (isNative) Browser.open({ url, presentationStyle: 'popover' }).catch(() => window.open(url, '_blank'));
  else window.open(url, '_blank', 'noopener');
}

/** Phiên bản app (bản web: theo package.json lúc build) */
export async function appVersion(): Promise<string> {
  if (isNative) {
    try {
      const i = await App.getInfo();
      return `${i.version} (${i.build})`;
    } catch {}
  }
  return __APP_VERSION__;
}

export function haptic(strength: 'light' | 'medium' | 'heavy' = 'light') {
  if (!hapticsOn()) return;
  if (isNative) {
    const style = strength === 'heavy' ? ImpactStyle.Heavy : strength === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light;
    Haptics.impact({ style }).catch(() => {});
  } else {
    navigator.vibrate?.(strength === 'heavy' ? 60 : strength === 'medium' ? 30 : 15);
  }
}

export function roomLink(code: string) {
  if (isNative || location.hostname === 'localhost') return `${WEB_URL}/?room=${code}`;
  const url = new URL(location.href);
  url.search = `?room=${code}`;
  return url.toString();
}

/** Chia sẻ mã phòng. Trả về true nếu đã chia sẻ / sao chép được. */
export async function shareRoom(code: string): Promise<'shared' | 'copied' | 'cancel'> {
  const url = roomLink(code);
  const name = appName();
  const text = L(
    `Vào chơi ${name} với mình nhé 💚\nMở app ${name} → Vào phòng → nhập mã: ${code}\nHoặc chơi ngay trên web:`,
    `Come play ${name} with me 💚\nOpen ${name} → Join → enter code: ${code}\nOr play right away on the web:`,
  );
  try {
    if (isNative) {
      await Share.share({ title: name, text, url, dialogTitle: L('Gửi cho người ấy', 'Send to your partner') });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title: name, text, url });
      return 'shared';
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    return 'copied';
  } catch {
    return 'cancel';
  }
}

/** Nút Back của Android */
export function onBackButton(cb: () => void) {
  if (platform !== 'android') return;
  App.addListener('backButton', cb);
}

export function exitApp() {
  if (platform === 'android') App.exitApp();
}
