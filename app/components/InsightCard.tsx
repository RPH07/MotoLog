import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

interface InsightCardProps {
    date: string;
}

export default function InsightCard({ date }: InsightCardProps) {
    return (
        <View className="bg-surface-alt rounded-xl p-4 border border-border-subtle border-l-4 border-l-accent-sage flex-row items-start gap-4">

            <View className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
                <MaterialIcons name="event" size={22} color="#032015" />
            </View>

            <View className="flex-1">
                <Text className="text-on-background font-bold text-base mb-1">
                    Estimasi Ganti Oli
                </Text>
                <Text className="text-text-secondary text-sm leading-5">
                    Berdasarkan pemakaian harian, diperkirakan jatuh pada <Text className="font-bold text-on-background">{date}</Text>.
                </Text>
            </View>

        </View>
    );
}