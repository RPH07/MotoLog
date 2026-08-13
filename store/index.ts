import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import maintenanceReducer from "./maintenanceSlice";

const maintenancePersistConfig = {
  key: "maintenance",
  storage: AsyncStorage,
};

const persistedMaintenanceReducer = persistReducer(
  maintenancePersistConfig,
  maintenanceReducer,
);

export const store = configureStore({
  reducer: {
    maintenance: persistedMaintenanceReducer,
    // fitur servis
    // service: persistedServiceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
