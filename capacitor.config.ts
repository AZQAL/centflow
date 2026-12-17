import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.centflow.app',
  appName: 'CentFlow',
  webDir: 'public',
  server: {
    url: 'https://centflow-lyart.vercel.app',
    cleartext: false
  }
};

export default config;