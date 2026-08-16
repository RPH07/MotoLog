import { colors } from "@/app/theme/colors";
import {
  addMonths,
  formatDisplayDate,
  formatKm,
  getMaintenanceStatus,
  getRemainingDays,
  getRemainingKm,
  getStatusLabel,
  isValidDateInput,
  MaintenanceStatus,
  parseKmInput as parseNumberInput,
  today,
} from "@/app/utils/maintenance";
import {
  MaintenanceActionMode,
  MaintenanceActionSheet,
} from "@/app/components/MaintenanceActionSheet";
import { MaintenanceHistoryList } from "@/app/components/MaintenanceHistoryList";
import { MaintenanceLogEditSheet } from "@/app/components/MaintenanceLogEditSheet";
import { AppDispatch, RootState } from "@/store";
import {
  deleteMaintenanceLog,
  markMaintenanceDone,
  setMaintenanceBaseLine,
  updateMaintenanceInterval,
  updateMaintenanceLog,
} from "@/store/maintenanceSlice";
import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

import { styles } from "./service.styles";

const getStatusMessage = (status: MaintenanceStatus, itemName: string) => {
  if (status === "due") {
    return `${itemName} sudah lewat jadwal. Cek servis ini sebelum dipakai jauh.`;
  }

  if (status === "warning") {
    return `${itemName} mulai mendekati jadwal servis.`;
  }

  if (status === "safe") {
    return `${itemName} masih dalam interval catatan saat ini.`;
  }

  return "Catatan awal belum diisi.";
};

export default function ServiceScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const { odometerCurrent, items, logs } = useSelector(
    (state: RootState) => state.maintenance,
  );
  const serviceItems = items.filter(
    (item) => item.category !== "oil" && item.enabled,
  );
  const serviceLogs = useMemo(
    () =>
      logs
        .filter((log) => serviceItems.some((item) => item.id === log.itemId))
        .slice()
        .reverse(),
    [logs, serviceItems],
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [actionMode, setActionMode] =
    useState<MaintenanceActionMode>("record");
  const [serviceKmInput, setServiceKmInput] = useState("");
  const [serviceDateInput, setServiceDateInput] = useState(today());
  const [notesInput, setNotesInput] = useState("");
  const [intervalKmInput, setIntervalKmInput] = useState("");
  const [intervalMonthsInput, setIntervalMonthsInput] = useState("");
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [editLogKmInput, setEditLogKmInput] = useState("");
  const [editLogDateInput, setEditLogDateInput] = useState(today());
  const [editLogNotesInput, setEditLogNotesInput] = useState("");

  const selectedItem = items.find((item) => item.id === selectedItemId);
  const selectedLog = logs.find((log) => log.id === selectedLogId);

  const openActionModal = (itemId: string) => {
    const item = serviceItems.find((serviceItem) => serviceItem.id === itemId);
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
    if (!selectedItem) {
      Alert.alert(
        "Item servis tidak ditemukan",
        "Tutup form lalu pilih item servis lagi.",
      );
      return;
    }

    const serviceKm = parseNumberInput(serviceKmInput);

    if (!serviceKmInput.trim() || Number.isNaN(serviceKm)) {
      Alert.alert("KM belum valid", "Masukkan angka KM catatan servis yang benar.");
      return;
    }

    if (serviceKm < 0) {
      Alert.alert("KM belum valid", "KM catatan servis tidak boleh negatif.");
      return;
    }

    if (serviceKm > odometerCurrent) {
      Alert.alert(
        "Update odometer dulu",
        `Odometer app masih ${formatKm(
          odometerCurrent,
        )}. Atur odometer di Beranda sebelum mencatat servis di ${formatKm(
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

    if (
      selectedItem.lastServiceKm !== null &&
      selectedItem.lastServiceDate !== null
    ) {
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
    if (!selectedItem) {
      Alert.alert(
        "Item servis tidak ditemukan",
        "Tutup form lalu pilih item servis lagi.",
      );
      return;
    }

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
    if (!selectedLog) {
      Alert.alert(
        "Riwayat servis tidak ditemukan",
        "Tutup form lalu pilih riwayat servis lagi.",
      );
      return;
    }

    const serviceKm = parseNumberInput(editLogKmInput);

    if (!editLogKmInput.trim() || Number.isNaN(serviceKm)) {
      Alert.alert("KM belum valid", "Masukkan angka KM riwayat servis yang benar.");
      return;
    }

    if (serviceKm < 0) {
      Alert.alert("KM belum valid", "KM riwayat servis tidak boleh negatif.");
      return;
    }

    if (serviceKm > odometerCurrent) {
      Alert.alert(
        "Update odometer dulu",
        `Odometer app masih ${formatKm(
          odometerCurrent,
        )}. Atur odometer di Beranda sebelum mengubah riwayat ke ${formatKm(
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
      "Hapus riwayat servis?",
      "Riwayat yang dihapus tidak bisa dikembalikan. Kalau ini catatan terakhir item, baseline servis akan mundur ke riwayat sebelumnya.",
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
          { paddingBottom: Math.max(insets.bottom + 96, 120) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>CATATAN SERVIS</Text>
          <Text style={styles.title}>Servis</Text>
          <Text style={styles.subtitle}>
            Pantau CVT, throttle body, kampas rem, busi, dan filter udara dari
            catatan lokal MotoLog.
          </Text>
        </View>

        <View style={styles.list}>
          {serviceItems.map((item) => {
            const lastServiceKm = item.lastServiceKm;
            const lastServiceDate = item.lastServiceDate;
            const hasBaseline =
              lastServiceKm !== null && lastServiceDate !== null;
            const status = getMaintenanceStatus({
              odometerCurrent,
              lastServiceKm,
              lastServiceDate,
              intervalKm: item.intervalKm,
              intervalMonths: item.intervalMonths,
            });
            const remainingKm =
              lastServiceKm !== null
                ? getRemainingKm(odometerCurrent, lastServiceKm, item.intervalKm)
                : null;
            const dueDate =
              lastServiceDate !== null
                ? addMonths(lastServiceDate, item.intervalMonths)
                : null;
            const remainingDays =
              dueDate !== null ? getRemainingDays(dueDate, new Date()) : null;
            const progress =
              lastServiceKm !== null
                ? Math.min(
                    Math.max(
                      (odometerCurrent - lastServiceKm) / item.intervalKm,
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
                  <View style={styles.iconWrap}>
                    <Feather
                      color={colors.accentPrimary}
                      name="tool"
                      size={20}
                    />
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.titleRow}>
                      <Text style={styles.cardTitle}>{item.name}</Text>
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
                    <Text style={styles.cardText}>
                      Interval {formatKm(item.intervalKm)} /{" "}
                      {item.intervalMonths} bulan
                    </Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor:
                          status === "due" || status === "warning"
                            ? colors.warning
                            : colors.accentPrimary,
                        width: `${progress * 100}%`,
                      },
                    ]}
                  />
                </View>

                <Text
                  style={[
                    styles.helper,
                    status === "due" ? styles.helperWarning : null,
                  ]}
                >
                  {hasBaseline && dueDate !== null
                    ? `${getStatusMessage(status, item.name)} Sisa sekitar ${formatKm(
                        Math.max(remainingKm ?? 0, 0),
                      )} atau ${Math.max(
                        remainingDays ?? 0,
                        0,
                      )} hari. Estimasi due ${formatDisplayDate(
                        dueDate.toISOString(),
                      )}.`
                    : "Catatan awal belum diisi. Nanti item ini belum ikut dihitung sebagai aman atau jatuh tempo."}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <MaintenanceHistoryList
          emptyText="Belum ada riwayat servis. Catatan pertama akan muncul setelah kamu simpan servis atau catatan awal."
          logs={serviceLogs}
          onDeleteLog={handleDeleteLog}
          onEditLog={openEditLogModal}
          title="Riwayat servis"
        />
      </ScrollView>

      <MaintenanceActionSheet
        actionMode={actionMode}
        dateInput={serviceDateInput}
        description="Pilih catat servis baru atau ubah interval pengingat item ini."
        intervalKmInput={intervalKmInput}
        intervalKmPlaceholder="Contoh: 8000"
        intervalMonthsInput={intervalMonthsInput}
        intervalMonthsPlaceholder="Contoh: 6"
        itemName={selectedItem?.name}
        kmInput={serviceKmInput}
        notesInput={notesInput}
        notesPlaceholder="Contoh: servis CVT ringan"
        onCancel={closeActionModal}
        onChangeActionMode={setActionMode}
        onChangeDate={setServiceDateInput}
        onChangeIntervalKm={setIntervalKmInput}
        onChangeIntervalMonths={setIntervalMonthsInput}
        onChangeKm={setServiceKmInput}
        onChangeNotes={setNotesInput}
        onSave={actionMode === "record" ? handleSaveRecord : handleSaveInterval}
        recordHint="Kalau KM catatan lebih tinggi dari odometer app, atur odometer dulu dari Beranda."
        recordLabel="Catat servis"
        visible={selectedItemId !== null}
      />

      <MaintenanceLogEditSheet
        dateInput={editLogDateInput}
        itemName={selectedLog?.itemName}
        kmInput={editLogKmInput}
        notesInput={editLogNotesInput}
        notesPlaceholder="Contoh: servis CVT ringan"
        onCancel={closeEditLogModal}
        onChangeDate={setEditLogDateInput}
        onChangeKm={setEditLogKmInput}
        onChangeNotes={setEditLogNotesInput}
        onSave={handleSaveEditedLog}
        title="Edit riwayat servis"
        visible={selectedLogId !== null}
      />
    </SafeAreaView>
  );
}
