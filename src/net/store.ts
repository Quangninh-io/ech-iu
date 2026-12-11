export type Unsub = () => void;

/**
 * Lớp lưu trữ đồng bộ tối giản, mô phỏng theo Firebase Realtime Database.
 * Có 2 bản: Firebase (chơi thật qua mạng) và Local (2 tab cùng trình duyệt, để thử).
 */
export interface Store {
  readonly kind: 'firebase' | 'local';
  readonly uid: string;
  get(path: string): Promise<any>;
  set(path: string, val: any): Promise<void>;
  update(path: string, val: Record<string, any>): Promise<void>;
  remove(path: string): Promise<void>;
  push(path: string, val: any): void;
  onValue(path: string, cb: (v: any) => void): Unsub;
  onChildAdded(path: string, cb: (key: string, v: any) => void): Unsub;
  transaction(path: string, fn: (cur: any) => any): Promise<{ committed: boolean; value: any }>;
  onDisconnectSet(path: string, val: any): void;
  cancelOnDisconnect(path: string): void;
  /** Theo dõi kết nối tới máy chủ */
  onConnection(cb: (connected: boolean) => void): Unsub;
  /** Mở/đóng kết nối tới máy chủ. Chỉ mở khi đang ở trong phòng để không chiếm suất kết nối
   *  (gói Firebase miễn phí giới hạn 100 kết nối cùng lúc). Trả về khi đã thông (hoặc hết giờ chờ). */
  connect(on: boolean, waitMs?: number): Promise<boolean>;
  /** Giờ máy chủ (ms) — đồng hồ chung để 2 máy chạy bục di chuyển khớp nhau */
  serverNow(): number;
  /**
   * Ghi thống kê (không chờ, lỗi thì bỏ qua): cập nhật nhiều nhánh dưới `path` cùng lúc.
   * Khoá trong `inc` được cộng thêm 1 phía máy chủ, khoá trong `now` nhận giờ máy chủ.
   * Bản Local không ghi gì.
   */
  log(path: string, val: Record<string, string | number | boolean>, inc?: string[], now?: string[]): void;
}

export function firebaseConfigFromEnv(): Record<string, string> | null {
  const env = import.meta.env;
  const cfg = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: env.VITE_FIREBASE_DATABASE_URL,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
  if (!cfg.apiKey || !cfg.databaseURL || !cfg.projectId) return null;
  return cfg as Record<string, string>;
}
