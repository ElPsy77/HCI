import { View } from 'react-native';
import { Button, Card, Header, Label, Note, Radio, Screen, Txt } from '../../../components/ui';
import { useGoBack } from '../../../components/useGoBack';
import { useTheme } from '../../../theme/theme';

const langs = [
  { id: 'ru', title: 'Русский', ready: true },
  { id: 'kk', title: 'Қазақша', ready: false },
  { id: 'en', title: 'English', ready: false },
];

export default function Language() {
  const goBack = useGoBack();
  const { c } = useTheme();
  return (
    <Screen narrow>
      <Header title="Язык приложения" subtitle="Интерфейс MVP — на русском" />
      <Label>Языки</Label>
      {langs.map((l) => (
        <Card key={l.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, opacity: l.ready ? 1 : 0.55 }}>
          <Radio checked={l.ready} />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight={l.ready ? 'semibold' : 'regular'}>
              {l.title}
            </Txt>
            {!l.ready ? (
              <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>
                В следующей версии
              </Txt>
            ) : null}
          </View>
        </Card>
      ))}
      <View style={{ marginTop: 12 }}>
        <Note title="Казахский и английский" text="Переводы интерфейса запланированы в версии для пилота — для казахоязычных и иностранных студентов." />
      </View>
      <Button title="Готово" style={{ marginTop: 24 }} onPress={goBack} />
    </Screen>
  );
}
