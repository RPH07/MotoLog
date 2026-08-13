import { colors } from "@/app/theme/colors";
import { AppDispatch } from "@/store";
import { completeOnboarding } from "@/store/maintenanceSlice";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

export default function OnboardingScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [odometer, setOdometer] = useState("");

  const handleSubmit = () => {
    const trimmedInput = odometer.trim();
    const parsedOdometer = Number(trimmedInput);

    if (!trimmedInput || Number.isNaN(parsedOdometer)) {
      Alert.alert("Odometer tidak valid", "Masukkan angka odometer motor kamu.");
      return;
    }

    if(parsedOdometer < 0) {
      Alert.alert("Odometer tidak valid", "Odometer tidak boleh bernilai negatif.");
      return;
    }

    dispatch(completeOnboarding({ odometerCurrent: parsedOdometer }));
    router.replace("/");
  }
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Feather color={colors.surface} name="tool" size={24} />
        </View>

        <Text style={styles.brand}>MOTOLOG</Text>
        <Text style={styles.title}>Setup motor dulu</Text>
        <Text style={styles.subtitle}>
          Cukup isi odometer sekarang. Preset oli dan servis utama langsung
          disiapkan setelah ini.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>ODOMETER SEKARANG</Text>
          <TextInput
            keyboardType="number-pad"
            placeholder="Contoh: 16000"
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            value={odometer}
            onChangeText={setOdometer}
          />

          <Pressable
            style={styles.button}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Mulai pakai MotoLog</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: colors.accentPrimary,
    borderRadius: 16,
    height: 56,
    justifyContent: "center",
    marginBottom: 24,
    width: 56,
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
    marginTop: 10,
  },
  form: {
    marginTop: 32,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.accentPrimary,
    borderRadius: 14,
    marginTop: 16,
    paddingVertical: 16,
  },
  buttonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: "700",
  },
});
