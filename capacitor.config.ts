import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mkeyio.echiu',
  appName: 'Chiếc Lưỡi Thần Kỳ',
  webDir: 'dist',
  backgroundColor: '#FBEBD8',
  ios: {
    contentInset: 'never',
    scrollEnabled: false,
  },
  android: {
    backgroundColor: '#FBEBD8',
    // chỉ bật khi build thử để soi lỗi trên máy thật: CAP_DEBUG=1 npx cap sync
    webContentsDebuggingEnabled: process.env.CAP_DEBUG === '1',
  },
  // tránh trùng tên gói SwiftPM của Firebase (theo hướng dẫn @capacitor-firebase/crashlytics)
  experimental: {
    ios: { spm: { packageOptions: { '@capacitor-firebase/crashlytics': { symlink: true } } } },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: '#FBEBD8',
      showSpinner: false,
    },
  },
};

export default config;
