import { View } from 'react-native';

interface OdometerHeaderProps {
    currentKm: number;
    onEditPress: () => void;
}

export default function OdometerHeader({currentKm, onEditPress}: OdometerHeaderProps) {
    const formattedkm = currentKm.toLocaleString('id-ID');

    return (
        <View className=''></View>
    )
}   