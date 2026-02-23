import Constants from 'expo-constants';

export const API_URL =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  'https://agri-connect-cross-platform-mobile-app.onrender.com';

export default API_URL;
