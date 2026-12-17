import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Button, EmptyState, Header, RowCard, Screen, SectionTitle } from '../../../components/ui';
import { findRoom } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Favorites() {
  const { c } = useTheme();
  const { favorites, toggleFavorite } = useStore();
  const list = favorites.map(findRoom).filter((r): r is NonNullable<typeof r> => !!r);
  return (
    <Screen>
      <Header title="Избранное" subtitle="Сохранённые помещения" />
      {list.length ? (
        <>
          <SectionTitle title="Мои места" style={{ marginTop: 6 }} />
          {list.map((r) => (
            <RowCard
              key={r.id}
              title={r.title}
              subtitle={`${r.building} • ${r.floor} этаж`}
              left={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Убрать из избранного"
                  onPress={() => toggleFavorite(r.id)}
                  style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Feather name="star" size={19} color={c.onPrimarySoft} />
                </Pressable>
              }
              onPress={() => router.push(`/map/room/${r.id}`)}
            />
          ))}
        </>
      ) : (
        <EmptyState icon="star" title="Пока пусто" text="Нажмите на звёздочку в карточке аудитории, чтобы добавить её сюда." />
      )}
      <View style={{ height: 40 }} />
      <Button title="Найти аудиторию" variant="secondary" onPress={() => router.push('/map/search')} />
    </Screen>
  );
}
