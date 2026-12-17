import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Button, Input, Label, OptionPair, Screen, Select, Txt } from '../components/ui';
import { groups, LangId } from '../data/mock';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';

export default function Login() {
  const { c } = useTheme();
  const { login, lang, setLang } = useStore();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [group, setGroup] = useState<string | undefined>();
  const canLogin = id.trim().length > 0 && password.length > 0 && !!group;

  return (
    <Screen>
      <View style={{ marginTop: 6 }}>
        <Txt size={24} weight="bold" color={c.primary}>
          orbis
        </Txt>
        <Txt size={10} weight="bold" color={c.secondary} upper>
          Студенческое приложение
        </Txt>
      </View>

      <Txt size={28} weight="bold" style={{ marginTop: 36 }}>
        Добро пожаловать
      </Txt>
      <Txt size={14} color={c.secondary} style={{ marginTop: 8 }}>
        Войдите, чтобы увидеть своё расписание и задачи в одном месте.
      </Txt>

      <Label>Язык приложения</Label>
      <OptionPair<LangId>
        value={lang}
        onChange={setLang}
        options={[
          { value: 'ru', label: 'Русский' },
          { value: 'kk', label: 'Қазақша' },
          { value: 'en', label: 'English' },
        ]}
      />

      <Label>Студенческий ID или почта IITU</Label>
      <Input value={id} onChangeText={setId} placeholder="Введите ID или почту" autoCapitalize="none" keyboardType="email-address" />

      <Label>Пароль</Label>
      <Input value={password} onChangeText={setPassword} placeholder="Введите пароль" secureTextEntry />

      <Label>Группа</Label>
      <Select value={group} placeholder="Выберите группу" title="Группа" options={groups.map((g) => g.id)} onChange={setGroup} />

      <Button
        title="Войти"
        disabled={!canLogin}
        style={{ marginTop: 24 }}
        onPress={() => {
          login(group!);
          router.replace('/home');
        }}
      />
      <Pressable
        accessibilityRole="link"
        style={{ marginTop: 22 }}
        onPress={() => Alert.alert('Помощь со входом', 'Используйте студенческий ID и пароль от портала IITU. Если не получается войти, обратитесь в деканат.')}
      >
        <Txt size={13} weight="semibold" color={c.primary}>
          Нужна помощь со входом?
        </Txt>
      </Pressable>
      <Txt size={11} color={c.secondary} style={{ marginTop: 18 }}>
        Это демо: подойдут любые ID и пароль.
      </Txt>
    </Screen>
  );
}
