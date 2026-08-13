import { colors } from "@/app/theme/colors";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FuelScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Bensin</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Input BBM belum dibuat</Text>
        <Text style={styles.cardText}>
          Tab ini disiapin dulu. Form liter, harga, odometer, dan konsumsi bisa
          masuk update berikutnya.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: "700",
  },
  card: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  cardText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
});
