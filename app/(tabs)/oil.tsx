import { colors } from "@/app/theme/colors";
import { AppDispatch, RootState } from "@/store";
import {
  deleteMaintenanceLog,
  markMaintenanceDone,
  setMaintenanceBaseLine,
  updateMaintenanceLog,
  updateMaintenanceInterval,
} from "@/store/maintenanceSlice";
import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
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

type OilActionMode = "record" | "interval";
type MaintenanceStatus = "safe" | "warning" | "due" | "missing";

type MaintenanceItemWithBaseline = {
  lastServiceKm: number;
  lastServiceDate: string;
};

const today = () => new Date().toISOString().split("T")[0];

const formatKm = (value: number) => `${value.toLocaleString("id-ID")} km`;
const parseNumberInput = (value: string) =>
  Number(value.trim().replace(/[.,\s]/g, ""));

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

const getRemainingKm = (
  current: number,
  lastServiceKm: number,
  intervalKm: number,
) => lastServiceKm + intervalKm - current;

const getRemainingDays = (targetDate: Date, currentDate: Date) =>
  Math.ceil((targetDate.getTime() - currentDate.getTime()) / 86_400_000);

const hasMaintenanceBaseline = <T extends {
  lastServiceKm: number | null;
  lastServiceDate: string | null;
}>(
  item: T,
): item is T & MaintenanceItemWithBaseline =>
  item.lastServiceKm !== null && item.lastServiceDate !== null;

const getStatusLabel = (status: MaintenanceStatus) => {
  if (status === "due") return "Jatuh Tempo";
  if (status === "warning") return "Mendekati";
  if (status === "safe") return "Aman";
  return "Belum Ada";
};

const getStatusMessage = (status: MaintenanceStatus, itemName: string) => {
  if (status === "due") {
    return `${itemName} sudah lewat jadwal. Sebaiknya jangan dibiasakan telat supaya kondisi mesin dan komponen tetap aman.`;
  }

  if (status === "warning") {
    return `${itemName} mulai mendekati jadwal. Siapkan penggantian kalau odometer terus naik.`;
  }

  if (status === "safe") {
    return `${itemName} masih dalam interval catatan saat ini.`;
  }

  return "Catatan awal belum diisi.";
};

const isValidDateInput = (value: string) => {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime());
};

export default function OilScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const inset = useSafeAreaInsets();
  const { odometerCurrent, items, logs } = useSelector(
    (state: RootState) => state.maintenance,
  );

  const oilItems = items.filter((item) => item.category === "oil" && item.enabled);
  const oilLogs = useMemo(
    () =>
      logs
        .filter((log) => oilItems.some((item) => item.id === log.itemId))
        .slice()
        .reverse(),
    [logs, oilItems],
  );

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [actionMode, setActionMode] = useState<OilActionMode>("record");
  const [serviceKmInput, setServiceKmInput] = useState("");
  const [serviceDateInput, setServiceDateInput] = useState(today());
  const [notesInput, setNotesInput] = useState("");
  const [intervalKmInput, setIntervalKmInput] = useState("");
  const [intervalMonthsInput, setIntervalMonthsInput] = useState("");
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [editLogKmInput, setEditLogKmInput] = useState("");
  const [editLogDateInput, setEditLogDateInput] = useState(today());
  const [editLogNotesInput, setEditLogNotesInput] = useState("");

  const selectedItem = oilItems.find((item) => item.id === selectedItemId);
  const selectedLog = logs.find((log) => log.id === selectedLogId);

  const getMaintenanceStatus = (
    item: (typeof oilItems)[number],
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

  const openActionModal = (itemId: string) => {
    const item = oilItems.find((oilItem) => oilItem.id === itemId);
    if (!item) return;

    setSelectedItemId(item.id);
    setActionMode("record");
    setServiceKmInput(String(odometerCurrent));
    setServiceDateInput(today());
    setNotesInput("");
    setIntervalKmInput(String(item.intervalKm));
    setIntervalMonthsInput(String(item.intervalMonths));
  };

  const closeActionModal = () => {
    setSelectedItemId(null);
    setActionMode("record");
    setServiceKmInput("");
    setServiceDateInput(today());
    setNotesInput("");
    setIntervalKmInput("");
    setIntervalMonthsInput("");
  };

  const openEditLogModal = (logId: string) => {
    const log = logs.find((historyLog) => historyLog.id === logId);
    if (!log) return;

    setSelectedLogId(log.id);
    setEditLogKmInput(String(log.serviceKm));
    setEditLogDateInput(log.serviceDate);
    setEditLogNotesInput(log.notes ?? "");
  };

  const closeEditLogModal = () => {
    setSelectedLogId(null);
    setEditLogKmInput("");
    setEditLogDateInput(today());
    setEditLogNotesInput("");
  };

  const handleSaveRecord = () => {
    if (!selectedItem) return;

    const serviceKm = parseNumberInput(serviceKmInput);

    if (!serviceKmInput.trim() || Number.isNaN(serviceKm)) {
      Alert.alert("KM belum valid", "Masukkan angka KM catatan oli yang benar.");
      return;
    }

    if (serviceKm < 0) {
      Alert.alert("KM belum valid", "KM catatan oli tidak boleh negatif.");
      return;
    }

    if (serviceKm > odometerCurrent) {
      Alert.alert(
        "Update odometer dulu",
        `Odometer app masih ${formatKm(
          odometerCurrent,
        )}. Update odometer di Beranda sebelum mencatat oli di ${formatKm(
          serviceKm,
        )}.`,
      );
      return;
    }

    if (!isValidDateInput(serviceDateInput)) {
      Alert.alert("Tanggal belum valid", "Gunakan format tanggal YYYY-MM-DD.");
      return;
    }

    const payload = {
      itemId: selectedItem.id,
      serviceKm,
      serviceDate: serviceDateInput,
      notes: notesInput.trim() || undefined,
    };

    if (hasMaintenanceBaseline(selectedItem)) {
      dispatch(markMaintenanceDone(payload));
    } else {
      dispatch(
        setMaintenanceBaseLine({
          itemId: payload.itemId,
          lastServiceKm: payload.serviceKm,
          lastServiceDate: payload.serviceDate,
          notes: payload.notes,
        }),
      );
    }

    closeActionModal();
  };

  const handleSaveInterval = () => {
    if (!selectedItem) return;

    const intervalKm = parseNumberInput(intervalKmInput);
    const intervalMonths = parseNumberInput(intervalMonthsInput);

    if (
      !intervalKmInput.trim() ||
      Number.isNaN(intervalKm) ||
      intervalKm <= 0
    ) {
      Alert.alert("Interval KM belum valid", "Masukkan interval KM lebih dari 0.");
      return;
    }

    if (
      !intervalMonthsInput.trim() ||
      Number.isNaN(intervalMonths) ||
      intervalMonths <= 0
    ) {
      Alert.alert(
        "Interval bulan belum valid",
        "Masukkan interval bulan lebih dari 0.",
      );
      return;
    }

    dispatch(
      updateMaintenanceInterval({
        itemId: selectedItem.id,
        intervalKm,
        intervalMonths,
      }),
    );
    closeActionModal();
  };

  const handleSaveEditedLog = () => {
    if (!selectedLog) return;

    const serviceKm = parseNumberInput(editLogKmInput);

    if (!editLogKmInput.trim() || Number.isNaN(serviceKm)) {
      Alert.alert("KM belum valid", "Masukkan angka KM riwayat oli yang benar.");
      return;
    }

    if (serviceKm < 0) {
      Alert.alert("KM belum valid", "KM riwayat oli tidak boleh negatif.");
      return;
    }

    if (serviceKm > odometerCurrent) {
      Alert.alert(
        "Update odometer dulu",
        `Odometer app masih ${formatKm(
          odometerCurrent,
        )}. Update odometer di Beranda sebelum mengubah riwayat ke ${formatKm(
          serviceKm,
        )}.`,
      );
      return;
    }

    if (!isValidDateInput(editLogDateInput)) {
      Alert.alert("Tanggal belum valid", "Gunakan format tanggal YYYY-MM-DD.");
      return;
    }

    dispatch(
      updateMaintenanceLog({
        logId: selectedLog.id,
        serviceKm,
        serviceDate: editLogDateInput,
        notes: editLogNotesInput.trim() || undefined,
      }),
    );
    closeEditLogModal();
  };

  const handleDeleteLog = (logId: string) => {
    Alert.alert(
      "Hapus riwayat oli?",
      "Riwayat yang dihapus tidak bisa dikembalikan. Kalau ini catatan terakhir item, baseline oli akan mundur ke riwayat sebelumnya.",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => dispatch(deleteMaintenanceLog(logId)),
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(inset.bottom + 96, 120) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>CATATAN OLI</Text>
          <Text style={styles.title}>Oli</Text>
          <Text style={styles.subtitle}>
            Pantau oli mesin dan oli gardan berdasarkan odometer dan tanggal
            catatan terakhir.
          </Text>
        </View>

        <View style={styles.odometerStrip}>
          <Feather color={colors.accentPrimary} name="activity" size={18} />
          <View>
            <Text style={styles.stripLabel}>ODOMETER APP</Text>
            <Text style={styles.stripValue}>{formatKm(odometerCurrent)}</Text>
          </View>
        </View>

        <View style={styles.list}>
          {oilItems.map((item) => {
            const status = getMaintenanceStatus(item);
            const hasBaseline = hasMaintenanceBaseline(item);
            const accent =
              item.id === "engine_oil"
                ? colors.accentPrimary
                : colors.accentSecondary;
            const remainingKm = hasBaseline
              ? getRemainingKm(odometerCurrent, item.lastServiceKm, item.intervalKm)
              : null;
            const dueDate = hasBaseline
              ? addMonths(item.lastServiceDate, item.intervalMonths)
              : null;
            const remainingDays = dueDate
              ? getRemainingDays(dueDate, new Date())
              : null;
            const progress = hasBaseline
              ? Math.min(
                  Math.max(
                    (odometerCurrent - item.lastServiceKm) / item.intervalKm,
                    0,
                  ),
                  1,
                )
              : 0;

            return (
              <Pressable
                accessibilityRole="button"
                key={item.id}
                onPress={() => openActionModal(item.id)}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.iconWrap, { backgroundColor: accent }]}>
                    <Feather color={colors.surface} name="droplet" size={20} />
                  </View>
                  <View style={styles.cardTitleGroup}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Text style={styles.cardText}>
                      Interval {formatKm(item.intervalKm)} / {item.intervalMonths} bulan
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.status,
                      status === "due" || status === "warning"
                        ? styles.statusWarning
                        : null,
                    ]}
                  >
                    {getStatusLabel(status)}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor:
                          status === "due" || status === "warning"
                            ? colors.warning
                            : accent,
                        width: `${progress * 100}%`,
                      },
                    ]}
                  />
                </View>

                {hasBaseline ? (
                  <>
                    <View style={styles.metricGrid}>
                      <View style={styles.metric}>
                        <Text style={styles.metricLabel}>Sisa KM</Text>
                        <Text style={styles.metricValue}>
                          {formatKm(Math.max(remainingKm ?? 0, 0))}
                        </Text>
                      </View>
                      <View style={styles.metric}>
                        <Text style={styles.metricLabel}>Estimasi due</Text>
                        <Text style={styles.metricValue}>
                          {dueDate ? formatDisplayDate(dueDate.toISOString()) : "-"}
                        </Text>
                      </View>
                      <View style={styles.metric}>
                        <Text style={styles.metricLabel}>Catatan terakhir</Text>
                        <Text style={styles.metricValue}>
                          {formatKm(item.lastServiceKm)}
                        </Text>
                      </View>
                      <View style={styles.metric}>
                        <Text style={styles.metricLabel}>Sisa hari</Text>
                        <Text style={styles.metricValue}>
                          {Math.max(remainingDays ?? 0, 0)} hari
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.statusMessage,
                        status === "due" ? styles.statusMessageWarning : null,
                      ]}
                    >
                      {getStatusMessage(status, item.name)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.missingText}>
                    Catatan awal belum diisi. Tap card ini untuk masukin KM dan
                    tanggal terakhir ganti oli yang kamu ingat.
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.historyBox}>
          <Text style={styles.sectionTitle}>Riwayat oli</Text>
          {oilLogs.length > 0 ? (
            <View style={styles.historyList}>
              {oilLogs.map((log) => (
                <View key={log.id} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <Feather
                      color={colors.accentPrimary}
                      name="file-text"
                      size={16}
                    />
                  </View>
                  <View style={styles.historyBody}>
                    <Text style={styles.historyTitle}>{log.itemName}</Text>
                    <Text style={styles.historyText}>
                      {formatKm(log.serviceKm)} - {formatDisplayDate(log.serviceDate)}
                    </Text>
                    {log.notes ? (
                      <Text style={styles.historyNote}>{log.notes}</Text>
                    ) : null}
                  </View>
                  <View style={styles.historyActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openEditLogModal(log.id)}
                      style={styles.historyActionButton}
                    >
                      <Feather
                        color={colors.accentPrimary}
                        name="edit-2"
                        size={15}
                      />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleDeleteLog(log.id)}
                      style={styles.historyActionButton}
                    >
                      <Feather color={colors.warning} name="trash-2" size={15} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>
              Belum ada riwayat oli. Catatan pertama akan muncul setelah kamu
              simpan ganti oli atau catatan awal.
            </Text>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={closeActionModal}
        transparent
        visible={selectedItem !== undefined}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={styles.backdropPressArea} onPress={closeActionModal} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{selectedItem?.name}</Text>
            <Text style={styles.sheetText}>
              Pilih catat oli baru atau ubah interval pengingat item ini.
            </Text>

            <View style={styles.segmentedControl}>
              <Pressable
                onPress={() => setActionMode("record")}
                style={[
                  styles.segmentButton,
                  actionMode === "record" ? styles.segmentButtonActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    actionMode === "record" ? styles.segmentTextActive : null,
                  ]}
                >
                  Catat oli
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setActionMode("interval")}
                style={[
                  styles.segmentButton,
                  actionMode === "interval" ? styles.segmentButtonActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    actionMode === "interval" ? styles.segmentTextActive : null,
                  ]}
                >
                  Interval
                </Text>
              </Pressable>
            </View>

            {actionMode === "record" ? (
              <View style={styles.form}>
                <View>
                  <Text style={styles.inputLabel}>KM catatan</Text>
                  <TextInput
                    keyboardType="number-pad"
                    onChangeText={setServiceKmInput}
                    placeholder="Contoh: 10500"
                    placeholderTextColor={colors.textSecondary}
                    style={styles.input}
                    value={serviceKmInput}
                  />
                </View>
                <View>
                  <Text style={styles.inputLabel}>Tanggal</Text>
                  <TextInput
                    onChangeText={setServiceDateInput}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.textSecondary}
                    style={styles.input}
                    value={serviceDateInput}
                  />
                </View>
                <View>
                  <Text style={styles.inputLabel}>Catatan opsional</Text>
                  <TextInput
                    multiline
                    onChangeText={setNotesInput}
                    placeholder="Contoh: Shell AX7 10W-40"
                    placeholderTextColor={colors.textSecondary}
                    style={[styles.input, styles.notesInput]}
                    value={notesInput}
                  />
                </View>
                <Text style={styles.formHint}>
                  Kalau KM catatan lebih tinggi dari odometer app, update
                  odometer dulu dari Beranda.
                </Text>
              </View>
            ) : (
              <View style={styles.form}>
                <View>
                  <Text style={styles.inputLabel}>Interval KM</Text>
                  <TextInput
                    keyboardType="number-pad"
                    onChangeText={setIntervalKmInput}
                    placeholder="Contoh: 2000"
                    placeholderTextColor={colors.textSecondary}
                    style={styles.input}
                    value={intervalKmInput}
                  />
                </View>
                <View>
                  <Text style={styles.inputLabel}>Interval bulan</Text>
                  <TextInput
                    keyboardType="number-pad"
                    onChangeText={setIntervalMonthsInput}
                    placeholder="Contoh: 2"
                    placeholderTextColor={colors.textSecondary}
                    style={styles.input}
                    value={intervalMonthsInput}
                  />
                </View>
              </View>
            )}

            <View style={styles.sheetActions}>
              <Pressable onPress={closeActionModal} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Batal</Text>
              </Pressable>
              <Pressable
                onPress={
                  actionMode === "record" ? handleSaveRecord : handleSaveInterval
                }
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Simpan</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={closeEditLogModal}
        transparent
        visible={selectedLog !== undefined}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={styles.backdropPressArea} onPress={closeEditLogModal} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Edit riwayat oli</Text>
            <Text style={styles.sheetText}>
              Ubah KM, tanggal, atau catatan untuk {selectedLog?.itemName}.
            </Text>

            <View style={styles.form}>
              <View>
                <Text style={styles.inputLabel}>KM catatan</Text>
                <TextInput
                  keyboardType="number-pad"
                  onChangeText={setEditLogKmInput}
                  placeholder="Contoh: 10500"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={editLogKmInput}
                />
              </View>
              <View>
                <Text style={styles.inputLabel}>Tanggal</Text>
                <TextInput
                  onChangeText={setEditLogDateInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={editLogDateInput}
                />
              </View>
              <View>
                <Text style={styles.inputLabel}>Catatan opsional</Text>
                <TextInput
                  multiline
                  onChangeText={setEditLogNotesInput}
                  placeholder="Contoh: Shell AX7 10W-40"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, styles.notesInput]}
                  value={editLogNotesInput}
                />
              </View>
            </View>

            <View style={styles.sheetActions}>
              <Pressable onPress={closeEditLogModal} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Batal</Text>
              </Pressable>
              <Pressable onPress={handleSaveEditedLog} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Simpan</Text>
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
    marginBottom: 18,
  },
  eyebrow: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  odometerStrip: {
    alignItems: "center",
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
    padding: 14,
  },
  stripLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  stripValue: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 2,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: 12,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  cardTitleGroup: {
    flex: 1,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  cardText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  status: {
    color: colors.accentPrimary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statusWarning: {
    color: colors.warning,
  },
  progressTrack: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 999,
    height: 8,
    marginTop: 16,
    overflow: "hidden",
  },
  progressFill: {
    borderRadius: 999,
    height: "100%",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  metric: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    flexGrow: 1,
    minWidth: "46%",
    padding: 12,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  metricValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 5,
  },
  missingText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 14,
  },
  statusMessage: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  statusMessageWarning: {
    color: colors.warning,
    fontWeight: "700",
  },
  historyBox: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 20,
    padding: 16,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  historyList: {
    gap: 10,
    marginTop: 12,
  },
  historyItem: {
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    padding: 12,
  },
  historyIcon: {
    alignItems: "center",
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 10,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  historyBody: {
    flex: 1,
  },
  historyActions: {
    flexDirection: "row",
    gap: 6,
  },
  historyActionButton: {
    alignItems: "center",
    borderColor: colors.borderSubtle,
    borderRadius: 10,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  historyTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  historyText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 3,
  },
  historyNote: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
  },
  sheetBackdrop: {
    backgroundColor: "rgba(43, 42, 40, 0.38)",
    flex: 1,
    justifyContent: "flex-end",
  },
  backdropPressArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
  },
  sheetHandle: {
    alignSelf: "center",
    backgroundColor: colors.borderSubtle,
    borderRadius: 999,
    height: 4,
    marginBottom: 16,
    width: 42,
  },
  sheetTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: "800",
  },
  sheetText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  segmentedControl: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    marginTop: 16,
    padding: 4,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: 9,
    flex: 1,
    paddingVertical: 10,
  },
  segmentButtonActive: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "800",
  },
  segmentTextActive: {
    color: colors.textPrimary,
  },
  form: {
    gap: 12,
    marginTop: 16,
  },
  inputLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 7,
    textTransform: "uppercase",
  },
  input: {
    borderColor: colors.borderSubtle,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  notesInput: {
    minHeight: 82,
    textAlignVertical: "top",
  },
  formHint: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  sheetActions: {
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
