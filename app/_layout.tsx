import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import '../global.css';
import { persistor, store } from "../store";

export default function RootLayout() {
  return (
    // 1. Provider ngebuka akses brankas (store) ke semua halaman aplikasi
    <Provider store={store}>
      {/* 2. PersistGate nahan UI loading sampai data dari AsyncStorage selesai ditarik */}
      <PersistGate loading={null} persistor={persistor}>
        {/* 3. Stack ini adalah navigasi utama dari Expo Router */}
        <Stack screenOptions={{ headerShown: false }} />
      </PersistGate>
    </Provider>
  );
}
