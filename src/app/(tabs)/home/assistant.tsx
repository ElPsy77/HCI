import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { Header, Note, Toggle, Txt } from '../../../components/ui';
import { CONTENT_MAX, useLayout } from '../../../components/layout';
import { askAssistant, ASSISTANT_URL, buildContext, type ChatTurn } from '../../../lib/assistant';
import { useStore } from '../../../state/store';
import { fonts, useTheme } from '../../../theme/theme';

const SUGGESTIONS = ['Какая у меня следующая пара и где?', 'Как пройти в аудиторию 702?', 'Какие дедлайны на этой неделе?', 'Как заказать справку об обучении?'];

type Msg = ChatTurn & { id: string; error?: boolean; ms?: number };

export default function Assistant() {
  const { c, fs } = useTheme();
  const { padH, tablet } = useLayout();
  const insets = useSafeAreaInsets();
  const { profile, lessons, tasks, bookings, closures, settings, updateSettings, now } = useStore();
  const share = settings.shareWithAssistant !== false;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  async function send(q: string) {
    const message = q.trim();
    if (!message || busy) return;
    setText('');
    const history: ChatTurn[] = msgs.filter((m) => !m.error).map(({ role, text }) => ({ role, text }));
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: 'user', text: message }]);
    setBusy(true);
    abort.current = new AbortController();
    try {
      const ctx = buildContext({ now: new Date(), profile, lessons, tasks, bookings, closures, share });
      const r = await askAssistant(message, history, ctx, abort.current.signal);
      setMsgs((m) => [...m, { id: r.id, role: 'model', text: r.answer, ms: r.ms }]);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setMsgs((m) => [...m, { id: `e${Date.now()}`, role: 'model', text: (e as Error).message || 'Не удалось связаться с ассистентом.', error: true }]);
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg, paddingTop: tablet ? Math.max(insets.top, 8) : insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingHorizontal: padH, paddingTop: tablet ? 8 : 0 }}>
        <View style={{ width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center' }}>
          <Header title="Ассистент Orbis" subtitle="Корпус, расписание, дедлайны и заявки" />
        </View>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: padH, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        <View style={{ width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center', gap: 10 }}>
          {!ASSISTANT_URL ? (
            <Note tone="warning" title="Ассистент не подключён" text="В этой сборке не задан адрес облачного сервиса (EXPO_PUBLIC_ASSISTANT_URL)." />
          ) : null}
          {msgs.length === 0 ? (
            <>
              <Note
                title="Отвечает языковая модель Gemini"
                text="Ассистент знает план корпуса и функции Orbis. Он может ошибаться — важное уточняйте в деканате."
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, borderRadius: 16, borderWidth: c.borderWidth, borderColor: c.border, padding: 14 }}>
                <View style={{ flex: 1 }}>
                  <Txt size={14} weight="semibold">
                    Учитывать моё расписание и дедлайны
                  </Txt>
                  <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>
                    Пары, задачи и брони уходят вместе с вопросом. Имя и ID студента не передаются.
                  </Txt>
                </View>
                <Toggle value={share} onChange={(v) => updateSettings({ shareWithAssistant: v })} label="Учитывать моё расписание и дедлайны" />
              </View>
              <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
                Попробуйте спросить:
              </Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {SUGGESTIONS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => send(s)}
                    accessibilityRole="button"
                    style={{ borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 }}
                  >
                    <Txt size={13}>{s}</Txt>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
          {msgs.map((m) => (
            <View
              key={m.id}
              accessibilityLabel={m.role === 'user' ? `Вы: ${m.text}` : `Ассистент: ${m.text}`}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                backgroundColor: m.role === 'user' ? c.primary : m.error ? c.dangerSoft ?? c.surface : c.surface,
                borderWidth: m.role === 'user' ? 0 : c.borderWidth,
                borderColor: c.border,
                borderRadius: 18,
                borderBottomRightRadius: m.role === 'user' ? 6 : 18,
                borderBottomLeftRadius: m.role === 'user' ? 18 : 6,
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <Txt size={14} color={m.role === 'user' ? '#fff' : m.error ? c.danger : c.text}>
                {m.text}
              </Txt>
            </View>
          ))}
          {busy ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 }}>
              <ActivityIndicator color={c.primary} />
              <Txt size={13} color={c.secondary}>
                Ассистент думает…
              </Txt>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: padH, paddingTop: 10, paddingBottom: 10 + insets.bottom, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.bg }}>
        <View style={{ width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Спросите что-нибудь…"
            placeholderTextColor={c.secondary}
            maxLength={600}
            multiline
            onSubmitEditing={() => send(text)}
            blurOnSubmit
            accessibilityLabel="Вопрос ассистенту"
            style={{
              flex: 1,
              minHeight: 46,
              maxHeight: 120,
              backgroundColor: c.surface,
              borderRadius: 16,
              borderWidth: c.borderWidth,
              borderColor: c.border,
              paddingHorizontal: 14,
              paddingTop: 12,
              paddingBottom: 12,
              fontFamily: fonts.regular,
              fontSize: fs(14),
              color: c.text,
            }}
          />
          <Pressable
            onPress={() => send(text)}
            disabled={busy || !text.trim()}
            accessibilityRole="button"
            accessibilityLabel="Отправить"
            style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: busy || !text.trim() ? c.border : c.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="send" size={19} color="#fff" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
