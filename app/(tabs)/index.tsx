import { colors } from "@/app/theme/colors";
import { AppDispatch, RootState } from "@/store";
import { updateOdometer } from "@/store/maintenanceSlice";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

const formatKm = (value: number) => `${value.toLocaleString("id-ID")} km`;
const parseKmInput = (value: string) => Number(value.trim().replace(/[.,\s]/g, ""));
const getRemainingKm = (current: number, lastServiceKm: number, intervalKm: number) =>
  lastServiceKm + intervalKm - current;

const formatDisplayDate = (date: string) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const addMonths = (date: string, months: number) => {
  const nextDate = new Date(date);
  nextDate.setMonth(nextDate.getMonth() + months);
  return nextDate;
};

const getRemainingDays = (targetDate: Date, currentDate: Date) =>
  Math.ceil((targetDate.getTime() - currentDate.getTime()) / 86_400_000);

type MaintenanceItemWithBaseline = {
  lastServiceKm: number;
  lastServiceDate: string;
};

type MaintenanceStatus = "safe" | "warning" | "due" | "missing";

const hasMaintenanceBaseline = <T extends {
  lastServiceKm: number | null;
  lastServiceDate: string | null;
}>(
  item: T,
): item is T & MaintenanceItemWithBaseline =>
  item.lastServiceKm !== null && item.lastServiceDate !== null;

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [isOdometerModalVisible, setIsOdometerModalVisible] = useState(false);
  const [odometerInput, setOdometerInput] = useState("");

  const { odometerCurrent, dateLatestUpdate, items, logs } = useSelector(
    (state: RootState) => state.maintenance,
  );

  const enabledItems = items.filter((item) => item.enabled);

  const itemsWithBaseline = enabledItems.filter(hasMaintenanceBaseline);

  const getMaintenanceStatus = (
    item: (typeof enabledItems)[number],
  ): MaintenanceStatus => {
    if (!hasMaintenanceBaseline(item)) {
      return "missing";
    }

    const remainingKm = getRemainingKm(
      odometerCurrent,
      item.lastServiceKm,
      item.intervalKm,
    );
    const remainingDays = getRemainingDays(
      addMonths(item.lastServiceDate, item.intervalMonths),
      new Date(),
    );
    const warningKm = Math.max(300, item.intervalKm * 0.15);

    if (remainingKm <= 0 || remainingDays <= 0) {
      return "due";
    }

    if (remainingKm <= warningKm || remainingDays <= 14) {
      return "warning";
    }

    return "safe";
  };

  const statusCounts = enabledItems.reduce(
    (counts, item) => {
      counts[getMaintenanceStatus(item)] += 1;
      return counts;
    },
    {
      safe: 0,
      warning: 0,
      due: 0,
      missing: 0,
    } satisfies Record<MaintenanceStatus, number>,
  );

  const sortedByDue = [...itemsWithBaseline].sort((a, b) => {
    const statusPriority: Record<MaintenanceStatus, number> = {
      due: 0,
      warning: 1,
      safe: 2,
      missing: 3,
    };
    const statusA = getMaintenanceStatus(a);
    const statusB = getMaintenanceStatus(b);

    if (statusPriority[statusA] !== statusPriority[statusB]) {
      return statusPriority[statusA] - statusPriority[statusB];
    }

    const remainingA = getRemainingKm(
      odometerCurrent,
      a.lastServiceKm,
      a.intervalKm,
    );
    const remainingB = getRemainingKm(
      odometerCurrent,
      b.lastServiceKm,
      b.intervalKm,
    );

    return remainingA - remainingB;
  });

  const nextItem = sortedByDue[0];
  const nextItemRemainingKm = nextItem
    ? getRemainingKm(
        odometerCurrent,
        nextItem.lastServiceKm,
        nextItem.intervalKm,
      )
    : null;
  const nextItemRemainingDays = nextItem
    ? getRemainingDays(
        addMonths(nextItem.lastServiceDate, nextItem.intervalMonths),
        new Date(),
      )
    : null;
  const nextItemStatus = nextItem ? getMaintenanceStatus(nextItem) : "missing";
  const latestLog = logs.length > 0 ? logs[logs.length - 1] : null;
  const highestLoggedKm = logs.reduce(
    (highestKm, log) => Math.max(highestKm, log.serviceKm),
    0,
  );

  const inset = useSafeAreaInsets();

  const openOdometerModal = () => {
    setOdometerInput("");
    setIsOdometerModalVisible(true);
  };

  const closeOdometerModal = () => {
    setIsOdometerModalVisible(false);
    setOdometerInput("");
  };

  const handleUpdateOdometer = () => {
    const parsedOdometer = parseKmInput(odometerInput);

    if (!odometerInput.trim() || Number.isNaN(parsedOdometer)) {
      Alert.alert("Odometer belum valid", "Masukkan angka odometer yang benar.");
      return;
    }

    if (parsedOdometer < 0) {
      Alert.alert("Odometer belum valid", "Odometer tidak boleh negatif.");
      return;
    }

    if (parsedOdometer < highestLoggedKm) {
      Alert.alert(
        "Odometer belum valid",
        `Odometer tidak boleh lebih kecil dari riwayat servis tertinggi ${formatKm(
          highestLoggedKm,
        )}.`,
      );
      return;
    }

    dispatch(updateOdometer(parsedOdometer));
    closeOdometerModal();
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, 
          {paddingBottom: Math.max(inset.bottom + 96, 120)}
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.brand}>MOTOLOG</Text>
          <Text style={styles.title}>Beranda</Text>
          <Text style={styles.subtitle}>
            Ringkasan odometer, oli, dan servis yang perlu dicek berikutnya.
          </Text>
        </View>

        <View style={styles.odometerCard}>
          <View style={styles.odometerHeader}>
            <Text style={styles.label}>ODOMETER SAAT INI</Text>
            <Pressable
              accessibilityRole="button"
              onPress={openOdometerModal}
              style={styles.editButton}
            >
              <Feather color={colors.accentPrimary} name="edit-2" size={16} />
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          </View>
          <Text style={styles.odometer}>{formatKm(odometerCurrent)}</Text>
          <Text style={styles.helper}>
            Terakhir diperbarui: {dateLatestUpdate}. Update odometer saat KM kendaraan berubah.
          </Text>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Feather color={colors.accentPrimary} name="activity" size={20} />
            <Text style={styles.summaryLabel}>Overview</Text>
            <Text style={styles.summaryValue}>{enabledItems.length} item</Text>
            <View style={styles.statusGrid}>
              <Text style={styles.statusText}>Aman {statusCounts.safe}</Text>
              <Text style={styles.statusText}>Mepet {statusCounts.warning}</Text>
              <Text style={styles.statusText}>Due {statusCounts.due}</Text>
              <Text style={styles.statusText}>Belum {statusCounts.missing}</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Feather color={colors.accentPrimary} name="file-text" size={20} />
            <Text style={styles.summaryLabel}>Catatan terakhir</Text>
            <Text style={styles.summaryValue}>
              {latestLog ? latestLog.itemName : "Belum ada"}
            </Text>
            <Text style={styles.summaryHint}>
              {latestLog
                ? `${formatKm(latestLog.serviceKm)} - ${formatDisplayDate(
                    latestLog.serviceDate,
                  )}`
                : "Catatan servis akan muncul di sini."}
            </Text>
          </View>
        </View>

        <View style={styles.nextCard}>
          <Text style={styles.sectionTitle}>Prioritas berikutnya</Text>
          {nextItem ? (
            <>
              <Text style={styles.nextTitle}>{nextItem.name}</Text>
              <Text style={styles.emptyText}>
                {nextItemStatus === "due"
                  ? `${nextItem.name} sudah jatuh tempo berdasarkan odometer atau tanggal servis. Tandai selesai setelah maintenance dilakukan.`
                  : nextItemStatus === "warning"
                    ? `${nextItem.name} mulai mendekati jadwal. Sisa sekitar ${formatKm(
                        Math.max(nextItemRemainingKm ?? 0, 0),
                      )} atau ${Math.max(
                        nextItemRemainingDays ?? 0,
                        0,
                      )} hari.`
                    : `${nextItem.name} adalah jadwal terdekat yang datanya sudah siap. Sisa sekitar ${formatKm(
                        nextItemRemainingKm ?? 0,
                      )} dari interval ${formatKm(nextItem.intervalKm)}.`}
              </Text>
            </>
          ) : (
            <Text style={styles.emptyText}>
              Lengkapi catatan awal oli atau servis dulu supaya MotoLog bisa
              kasih prioritas yang akurat.
            </Text>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={closeOdometerModal}
        transparent
        visible={isOdometerModalVisible}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Atur odometer</Text>
            <Text style={styles.modalText}>
              Masukkan angka odometer aktual. Nilainya boleh dikoreksi selama tidak lebih
              kecil dari riwayat servis yang sudah tersimpan.
            </Text>
            <TextInput
              keyboardType="number-pad"
              onChangeText={setOdometerInput}
              placeholder="Contoh: 10500"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={odometerInput}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={closeOdometerModal} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Batal</Text>
              </Pressable>
              <Pressable onPress={handleUpdateOdometer} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Terapkan</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  brand: {
    color: colors.accentPrimary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginBottom: 10,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 34,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  odometerCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  odometerHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  editButton: {
    alignItems: "center",
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  editButtonText: {
    color: colors.accentPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  odometer: {
    color: colors.textPrimary,
    fontSize: 42,
    fontWeight: "800",
    marginTop: 8,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  summaryCard: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 16,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 14,
    textTransform: "uppercase",
  },
  summaryValue: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 6,
  },
  summaryHint: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  statusText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  nextCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  nextTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 10,
  },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(43, 42, 40, 0.38)",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    width: "100%",
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "800",
  },
  modalText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  input: {
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
    marginTop: 18,
  },
  primaryButton: {
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryButton: {
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "800",
  },
});
