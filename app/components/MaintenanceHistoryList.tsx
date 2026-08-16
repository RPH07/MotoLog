import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/app/theme/colors";
import { formatDisplayDate, formatKm } from "@/app/utils/maintenance";

type MaintenanceHistoryLog = {
  id: string;
  itemName: string;
  serviceKm: number;
  serviceDate: string;
  notes?: string;
};

type MaintenanceHistoryListProps = {
  emptyText: string;
  logs: MaintenanceHistoryLog[];
  onDeleteLog: (logId: string) => void;
  onEditLog: (logId: string) => void;
  title: string;
};

export function MaintenanceHistoryList({
  emptyText,
  logs,
  onDeleteLog,
  onEditLog,
  title,
}: MaintenanceHistoryListProps) {
  return (
    <View style={styles.historyBox}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {logs.length > 0 ? (
        <View style={styles.historyList}>
          {logs.map((log) => (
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
                  onPress={() => onEditLog(log.id)}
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
                  onPress={() => onDeleteLog(log.id)}
                  style={styles.historyActionButton}
                >
                  <Feather color={colors.warning} name="trash-2" size={15} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptyText}>{emptyText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
