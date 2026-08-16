import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors } from "@/app/theme/colors";

export type MaintenanceActionMode = "record" | "interval";

type MaintenanceActionSheetProps = {
  actionMode: MaintenanceActionMode;
  dateInput: string;
  description: string;
  intervalKmInput: string;
  intervalKmPlaceholder: string;
  intervalMonthsInput: string;
  intervalMonthsPlaceholder: string;
  itemName?: string;
  kmInput: string;
  notesInput: string;
  notesPlaceholder: string;
  onCancel: () => void;
  onChangeActionMode: (mode: MaintenanceActionMode) => void;
  onChangeDate: (value: string) => void;
  onChangeIntervalKm: (value: string) => void;
  onChangeIntervalMonths: (value: string) => void;
  onChangeKm: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onSave: () => void;
  recordHint: string;
  recordLabel: string;
  visible: boolean;
};

export function MaintenanceActionSheet({
  actionMode,
  dateInput,
  description,
  intervalKmInput,
  intervalKmPlaceholder,
  intervalMonthsInput,
  intervalMonthsPlaceholder,
  itemName,
  kmInput,
  notesInput,
  notesPlaceholder,
  onCancel,
  onChangeActionMode,
  onChangeDate,
  onChangeIntervalKm,
  onChangeIntervalMonths,
  onChangeKm,
  onChangeNotes,
  onSave,
  recordHint,
  recordLabel,
  visible,
}: MaintenanceActionSheetProps) {
  return (
    <Modal
      animationType="slide"
      onRequestClose={onCancel}
      transparent
      visible={visible}
    >
      <View style={styles.sheetBackdrop}>
        <Pressable style={styles.backdropPressArea} onPress={onCancel} />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>{itemName}</Text>
          <Text style={styles.sheetText}>{description}</Text>

          <View style={styles.segmentedControl}>
            <Pressable
              onPress={() => onChangeActionMode("record")}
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
                {recordLabel}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onChangeActionMode("interval")}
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
                  onChangeText={onChangeKm}
                  placeholder="Contoh: 10500"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={kmInput}
                />
              </View>
              <View>
                <Text style={styles.inputLabel}>Tanggal</Text>
                <TextInput
                  onChangeText={onChangeDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={dateInput}
                />
              </View>
              <View>
                <Text style={styles.inputLabel}>Catatan opsional</Text>
                <TextInput
                  multiline
                  onChangeText={onChangeNotes}
                  placeholder={notesPlaceholder}
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, styles.notesInput]}
                  value={notesInput}
                />
              </View>
              <Text style={styles.formHint}>{recordHint}</Text>
            </View>
          ) : (
            <View style={styles.form}>
              <View>
                <Text style={styles.inputLabel}>Interval KM</Text>
                <TextInput
                  keyboardType="number-pad"
                  onChangeText={onChangeIntervalKm}
                  placeholder={intervalKmPlaceholder}
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={intervalKmInput}
                />
              </View>
              <View>
                <Text style={styles.inputLabel}>Interval bulan</Text>
                <TextInput
                  keyboardType="number-pad"
                  onChangeText={onChangeIntervalMonths}
                  placeholder={intervalMonthsPlaceholder}
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  value={intervalMonthsInput}
                />
              </View>
            </View>
          )}

          <View style={styles.sheetActions}>
            <Pressable onPress={onCancel} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Batal</Text>
            </Pressable>
            <Pressable onPress={onSave} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Simpan</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
