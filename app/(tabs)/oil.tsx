import { colors } from "@/app/theme/colors";
import {
  addMonths,
  formatDisplayDate,
  formatKm,
  getMaintenanceStatus,
  getRemainingDays,
  getRemainingKm,
  getStatusLabel,
  hasMaintenanceBaseline,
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

import { styles } from "./oil.styles";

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
  const [actionMode, setActionMode] = useState<MaintenanceActionMode>("record");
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

  const getItemStatus = (item: (typeof oilItems)[number]) =>
    getMaintenanceStatus({
      odometerCurrent,
      lastServiceKm: item.lastServiceKm,
      lastServiceDate: item.lastServiceDate,
      intervalKm: item.intervalKm,
      intervalMonths: item.intervalMonths,
    });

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
            const status = getItemStatus(item);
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

        <MaintenanceHistoryList
          emptyText="Belum ada riwayat oli. Catatan pertama akan muncul setelah kamu simpan ganti oli atau catatan awal."
          logs={oilLogs}
          onDeleteLog={handleDeleteLog}
          onEditLog={openEditLogModal}
          title="Riwayat oli"
        />
      </ScrollView>

      <MaintenanceActionSheet
        actionMode={actionMode}
        dateInput={serviceDateInput}
        description="Pilih catat oli baru atau ubah interval pengingat item ini."
        intervalKmInput={intervalKmInput}
        intervalKmPlaceholder="Contoh: 2000"
        intervalMonthsInput={intervalMonthsInput}
        intervalMonthsPlaceholder="Contoh: 2"
        itemName={selectedItem?.name}
        kmInput={serviceKmInput}
        notesInput={notesInput}
        notesPlaceholder="Contoh: Shell AX7 10W-40"
        onCancel={closeActionModal}
        onChangeActionMode={setActionMode}
        onChangeDate={setServiceDateInput}
        onChangeIntervalKm={setIntervalKmInput}
        onChangeIntervalMonths={setIntervalMonthsInput}
        onChangeKm={setServiceKmInput}
        onChangeNotes={setNotesInput}
        onSave={actionMode === "record" ? handleSaveRecord : handleSaveInterval}
        recordHint="Kalau KM catatan lebih tinggi dari odometer app, update odometer dulu dari Beranda."
        recordLabel="Catat oli"
        visible={selectedItem !== undefined}
      />

      <MaintenanceLogEditSheet
        dateInput={editLogDateInput}
        itemName={selectedLog?.itemName}
        kmInput={editLogKmInput}
        notesInput={editLogNotesInput}
        notesPlaceholder="Contoh: Shell AX7 10W-40"
        onCancel={closeEditLogModal}
        onChangeDate={setEditLogDateInput}
        onChangeKm={setEditLogKmInput}
        onChangeNotes={setEditLogNotesInput}
        onSave={handleSaveEditedLog}
        title="Edit riwayat oli"
        visible={selectedLogId !== null}
      />
    </SafeAreaView>
  );
}
