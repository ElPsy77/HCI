import { useGoBack } from '../../../components/useGoBack';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button, Card, Header, Label, Note, Radio, Screen, Txt } from '../../../components/ui';
import { LangId, languages } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Language() {
  const goBack = useGoBack();
  const { c } = useTheme();
  const { lang, setLang } = useStore();
  const [value, setValue] = useState<LangId>(lang);

  return (
    <Screen>
      <Header title="Язык приложения" subtitle="Выберите удобный язык интерфейса" />
      <Note title="Для иностранных и приезжих студентов" text="Язык можно изменить в любой момент. Учебные данные останутся прежними." />
      <Label>Доступные языки</Label>
      {languages.map((l) => {
        const active = l.id === value;
        return (
          <Pressable key={l.id} accessibilityRole="radio" accessibilityState={{ checked: active }} onPress={() => setValue(l.id)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="semibold">
                  {l.title}
                </Txt>
                <Txt size={12} color={active ? c.primary : c.secondary} style={{ marginTop: 4 }}>
                  {active ? 'Выбран' : l.hint}
                </Txt>
              </View>
              <Radio checked={active} />
            </Card>
          </Pressable>
        );
      })}
      <Button
        title="Сохранить язык"
        style={{ marginTop: 22 }}
        onPress={() => {
          setLang(value);
          goBack();
        }}
      />
    </Screen>
  );
}
