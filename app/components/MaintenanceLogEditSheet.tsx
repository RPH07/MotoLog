import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors } from "@/app/theme/colors";

type MaintenanceLogEditSheetProps = {
  dateInput: string;
  itemName?: string;
  kmInput: string;
  notesInput: string;
  notesPlaceholder: string;
  onCancel: () => void;
  onChangeDate: (value: string) => void;
  onChangeKm: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onSave: () => void;
  title: string;
  visible: boolean;
};

export function MaintenanceLogEditSheet({
  dateInput,
  itemName,
  kmInput,
  notesInput,
  notesPlaceholder,
  onCancel,
  onChangeDate,
  onChangeKm,
  onChangeNotes,
  onSave,
  title,
  visible,
}: MaintenanceLogEditSheetProps) {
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
          <Text style={styles.sheetTitle}>{title}</Text>
          <Text style={styles.sheetText}>
            Ubah KM, tanggal, atau catatan untuk {itemName ?? "riwayat ini"}.
          </Text>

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
          </View>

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
    marginTop: 8,
  },
  form: {
    gap: 14,
    marginTop: 18,
  },
  inputLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 8,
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
