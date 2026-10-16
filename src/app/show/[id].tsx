import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '../../components/PlaceholderScreen';

export default function ShowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <PlaceholderScreen text={`Her kommer seriedetaljer for serie ${id}.`} />
  );
}
