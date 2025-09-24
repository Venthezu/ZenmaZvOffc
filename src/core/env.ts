import Constants from 'expo-constants';

interface EnvConfig {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  GOOGLE_CLIENT_ID: string;
  GITHUB_CLIENT_ID: string;
  ADMOB_APP_ID: string;
  ADMOB_BANNER_ID: string;
  ADMOB_INTERSTITIAL_ID: string;
  ZERONEWATCH_API_URL: string;
  DOWNLOADER_API_URL: string;
  APP_VERSION: string;
}

const env: EnvConfig = {
  SUPABASE_URL: Constants.expoConfig?.extra?.SUPABASE_URL || 'https://your-project.supabase.co',
  SUPABASE_ANON_KEY: Constants.expoConfig?.extra?.SUPABASE_ANON_KEY || 'your-anon-key',
  GOOGLE_CLIENT_ID: Constants.expoConfig?.extra?.GOOGLE_CLIENT_ID || 'your-google-client-id',
  GITHUB_CLIENT_ID: Constants.expoConfig?.extra?.GITHUB_CLIENT_ID || 'your-github-client-id',
  ADMOB_APP_ID: Constants.expoConfig?.extra?.ADMOB_APP_ID || 'ca-app-pub-test',
  ADMOB_BANNER_ID: Constants.expoConfig?.extra?.ADMOB_BANNER_ID || 'ca-app-pub-test/banner',
  ADMOB_INTERSTITIAL_ID: Constants.expoConfig?.extra?.ADMOB_INTERSTITIAL_ID || 'ca-app-pub-test/interstitial',
  ZERONEWATCH_API_URL: Constants.expoConfig?.extra?.ZERONEWATCH_API_URL || 'https://api.zeronewatch.com',
  DOWNLOADER_API_URL: Constants.expoConfig?.extra?.DOWNLOADER_API_URL || 'https://api.vreden.my.id',
  APP_VERSION: Constants.expoConfig?.extra?.APP_VERSION || '1.0.0',
};

export default env;