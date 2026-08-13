import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type MaintenanceCategory =
  | "oil"
  | "engine"
  | "transmission"
  | "cleaning"
  | "wear";

type MaintenanceItem = {
  id: string;
  name: string;
  category: MaintenanceCategory;
  lastServiceKm: number | null;
  intervalKm: number;
  intervalMonths: number;
  lastServiceDate: string | null;
  enabled: boolean;
  isPreset: boolean;
};

type MaintenanceLog = {
  id: string;
  itemId: string;
  itemName: string;
  serviceKm: number;
  serviceDate: string;
  notes?: string;
};

type MaintenanceState = {
  hasCompletedOnboarding: boolean;
  odometerCurrent: number;
  dateLatestUpdate: string;
  items: MaintenanceItem[];
  logs: MaintenanceLog[];
};

type CompleteOnboardingPayload = {
  odometerCurrent: number;
};

type MarkMaintenanceDonePayload = {
  itemId: string;
  serviceKm?: number;
  serviceDate?: string;
  notes?: string;
};

type setMaintenanceBaseLinePayload = {
  itemId: string;
  lastServiceKm: number;
  lastServiceDate: string;
  notes?: string;
};

type UpdateMaintenanceIntervalPayload = {
  itemId: string;
  intervalKm: number;
  intervalMonths: number;
};

type UpdateMaintenanceLogPayload = {
  logId: string;
  serviceKm: number;
  serviceDate: string;
  notes?: string;
};

const today = () => new Date().toISOString().split("T")[0];

const createLogId = (itemId: string, serviceDate: string) =>
  `Log-${serviceDate}-${itemId}-${Date.now()}`;

const syncItemBaselineFromLogs = (
  item: MaintenanceItem,
  logs: MaintenanceLog[],
) => {
  const latestLog = logs.filter((log) => log.itemId === item.id).at(-1);

  item.lastServiceKm = latestLog?.serviceKm ?? null;
  item.lastServiceDate = latestLog?.serviceDate ?? null;
};

const createPresetItems = (): MaintenanceItem[] => [
  {
    id: "engine_oil",
    name: "Oli Mesin",
    category: "oil",
    lastServiceKm: null,
    intervalKm: 2000,
    intervalMonths: 2,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "gear_oil",
    name: "Oli Gardan",
    category: "oil",
    lastServiceKm: null,
    intervalKm: 8000,
    intervalMonths: 8,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "cvt_service",
    name: "Cleaning / Service CVT",
    category: "transmission",
    lastServiceKm: null,
    intervalKm: 8000,
    intervalMonths: 6,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "throttle_body",
    name: "Cleaning Throttle Body",
    category: "cleaning",
    lastServiceKm: null,
    intervalKm: 10000,
    intervalMonths: 12,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "brake_pad",
    name: "Kampas Rem",
    category: "wear",
    lastServiceKm: null,
    intervalKm: 12000,
    intervalMonths: 6,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "spark_plug",
    name: "Busi",
    category: "engine",
    lastServiceKm: null,
    intervalKm: 8000,
    intervalMonths: 6,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
  {
    id: "air_filter",
    name: "Filter Udara",
    category: "engine",
    lastServiceKm: null,
    intervalKm: 10000,
    intervalMonths: 6,
    lastServiceDate: null,
    enabled: true,
    isPreset: true,
  },
];

// const initialDate = today();

const initialState: MaintenanceState = {
  hasCompletedOnboarding: false,
  odometerCurrent: 0,
  dateLatestUpdate: today(),
  items: createPresetItems(),
  logs: [],
};

export const maintenanceSlice = createSlice({
  name: "maintenance",
  initialState,
  reducers: {
    completeOnboarding: (
      state,
      action: PayloadAction<CompleteOnboardingPayload>,
    ) => {
      const setupDate = today();
      state.hasCompletedOnboarding = true;
      state.odometerCurrent = action.payload.odometerCurrent;
      state.dateLatestUpdate = setupDate;
      state.items = createPresetItems();
      state.logs = [];
    },

    updateOdometer: (state, action: PayloadAction<number>) => {
      state.odometerCurrent = action.payload;
      state.dateLatestUpdate = today();
    },

    setMaintenanceBaseLine: (
      state,
      action: PayloadAction<setMaintenanceBaseLinePayload>,
    ) => {
      const item = state.items.find(
        (item) => item.id === action.payload.itemId,
      );

      if (!item) return;

      item.lastServiceKm = action.payload.lastServiceKm;
      item.lastServiceDate = action.payload.lastServiceDate;

      state.logs.push({
        id: createLogId(item.id, action.payload.lastServiceDate),
        itemId: item.id,
        itemName: item.name,
        serviceKm: action.payload.lastServiceKm,
        serviceDate: action.payload.lastServiceDate,
        notes: action.payload.notes,
      });
    },

    markMaintenanceDone: (
      state,
      action: PayloadAction<MarkMaintenanceDonePayload>,
    ) => {
      const item = state.items.find(
        (item) => item.id === action.payload.itemId,
      );
      if (!item) return;

      const serviceKm = action.payload.serviceKm ?? state.odometerCurrent;
      const serviceDate = action.payload.serviceDate ?? today();

      item.lastServiceKm = serviceKm;
      item.lastServiceDate = serviceDate;

      state.logs.push({
        id: createLogId(item.id, serviceDate),
        itemId: item.id,
        itemName: item.name,
        serviceKm,
        serviceDate,
        notes: action.payload.notes,
      });
    },

    updateMaintenanceInterval: (
      state,
      action: PayloadAction<UpdateMaintenanceIntervalPayload>,
    ) => {
      const item = state.items.find(
        (item) => item.id === action.payload.itemId,
      );
      if (!item) return;

      item.intervalKm = action.payload.intervalKm;
      item.intervalMonths = action.payload.intervalMonths;
    },

    toggleMaintenanceItem: (state, action: PayloadAction<string>) => {
      const item = state.items.find((item) => item.id === action.payload);
      if (!item) return;

      item.enabled = !item.enabled;
    },

    updateMaintenanceLog: (
      state,
      action: PayloadAction<UpdateMaintenanceLogPayload>,
    ) => {
      const log = state.logs.find((log) => log.id === action.payload.logId);
      if (!log) return;

      log.serviceKm = action.payload.serviceKm;
      log.serviceDate = action.payload.serviceDate;
      log.notes = action.payload.notes;

      const item = state.items.find((item) => item.id === log.itemId);
      if (!item) return;

      syncItemBaselineFromLogs(item, state.logs);
    },

    deleteMaintenanceLog: (state, action: PayloadAction<string>) => {
      const log = state.logs.find((log) => log.id === action.payload);
      if (!log) return;

      state.logs = state.logs.filter((itemLog) => itemLog.id !== action.payload);

      const item = state.items.find((item) => item.id === log.itemId);
      if (!item) return;

      syncItemBaselineFromLogs(item, state.logs);
    },
  },
});

export const {
  completeOnboarding,
  updateOdometer,
  setMaintenanceBaseLine,
  markMaintenanceDone,
  updateMaintenanceInterval,
  toggleMaintenanceItem,
  updateMaintenanceLog,
  deleteMaintenanceLog,
} = maintenanceSlice.actions;

export default maintenanceSlice.reducer;
