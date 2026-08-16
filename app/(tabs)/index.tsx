import { colors } from "@/app/theme/colors";
import {
  addMonths,
  formatDisplayDate,
  formatKm,
  getMaintenanceStatus,
  getRemainingDays,
  getRemainingKm,
  hasMaintenanceBaseline,
  MaintenanceStatus,
  parseKmInput,
} from "@/app/utils/maintenance";
import { AppDispatch, RootState } from "@/store";
import { updateOdometer } from "@/store/maintenanceSlice";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

import { styles } from "./index.styles";

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [isOdometerModalVisible, setIsOdometerModalVisible] = useState(false);
  const [odometerInput, setOdometerInput] = useState("");

  const { odometerCurrent, dateLatestUpdate, items, logs } = useSelector(
    (state: RootState) => state.maintenance,
  );

  const enabledItems = items.filter((item) => item.enabled);

  const itemsWithBaseline = enabledItems.filter(hasMaintenanceBaseline);

  const getItemStatus = (item: (typeof enabledItems)[number]) =>
    getMaintenanceStatus({
      odometerCurrent,
      lastServiceKm: item.lastServiceKm,
      lastServiceDate: item.lastServiceDate,
      intervalKm: item.intervalKm,
      intervalMonths: item.intervalMonths,
    });

  const statusCounts = enabledItems.reduce(
    (counts, item) => {
      counts[getItemStatus(item)] += 1;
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
    const statusA = getItemStatus(a);
    const statusB = getItemStatus(b);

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
  const nextItemStatus = nextItem ? getItemStatus(nextItem) : "missing";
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
