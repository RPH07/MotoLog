export type MaintenanceStatus = "safe" | "warning" | "due" | "missing";

type MaintenanceBaseline = {
  lastServiceKm: number;
  lastServiceDate: string;
};

type MaintenanceStatusParams = {
  odometerCurrent: number;
  lastServiceKm: number | null;
  lastServiceDate: string | null;
  intervalKm: number;
  intervalMonths: number;
};

export const today = () => new Date().toISOString().split("T")[0];

export const formatKm = (value: number) =>
  `${value.toLocaleString("id-ID")} km`;

export const parseKmInput = (value: string) =>
  Number(value.trim().replace(/[.,\s]/g, ""));

export const formatDisplayDate = (date: string) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const addMonths = (date: string, months: number) => {
  const nextDate = new Date(date);
  nextDate.setMonth(nextDate.getMonth() + months);
  return nextDate;
};

export const getRemainingKm = (
  current: number,
  lastServiceKm: number,
  intervalKm: number,
) => lastServiceKm + intervalKm - current;

export const getRemainingDays = (targetDate: Date, currentDate: Date) =>
  Math.ceil((targetDate.getTime() - currentDate.getTime()) / 86_400_000);

export const hasMaintenanceBaseline = <
  T extends {
    lastServiceKm: number | null;
    lastServiceDate: string | null;
  },
>(
  item: T,
): item is T & MaintenanceBaseline =>
  item.lastServiceKm !== null && item.lastServiceDate !== null;

export const getMaintenanceStatus = ({
  odometerCurrent,
  lastServiceKm,
  lastServiceDate,
  intervalKm,
  intervalMonths,
}: MaintenanceStatusParams): MaintenanceStatus => {
  if (lastServiceKm === null || lastServiceDate === null) {
    return "missing";
  }

  const remainingKm = getRemainingKm(
    odometerCurrent,
    lastServiceKm,
    intervalKm,
  );
  const remainingDays = getRemainingDays(
    addMonths(lastServiceDate, intervalMonths),
    new Date(),
  );
  const warningKm = Math.max(300, intervalKm * 0.15);

  if (remainingKm <= 0 || remainingDays <= 0) {
    return "due";
  }

  if (remainingKm <= warningKm || remainingDays <= 14) {
    return "warning";
  }

  return "safe";
};

export const getStatusLabel = (status: MaintenanceStatus) => {
  if (status === "due") return "Jatuh Tempo";
  if (status === "warning") return "Mendekati";
  if (status === "safe") return "Aman";
  return "Belum Ada";
};

export const isValidDateInput = (value: string) => {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime());
};
