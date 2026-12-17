import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, TextInput, View } from 'react-native';
import { TeacherAvatar } from '../../../../components/domain';
import { Chip, Header, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { contacts, findContact } from '../../../../data/mock';
import { useStore } from '../../../../state/store';
import { fonts, useTheme } from '../../../../theme/theme';

export default function Chat() {
  const { c, fs } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = findContact(id) ?? contacts[0];
  const { chats, sendMessage } = useStore();
  const messages = chats[person.id] ?? [];
  const [text, setText] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    sendMessage(person.id, t);
    setText('');
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <Header
          title={person.name}
          below={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 38 }}>
              <TeacherAvatar online={person.online} />
              <Txt size={12} weight="semibold" color={person.online ? c.success : c.secondary}>
                {person.online ? `В сети • ${person.hours}` : `Не в сети • ${person.hours}`}
              </Txt>
            </View>
          }
        />
        <ScrollView ref={scroll} style={{ flex: 1 }} showsVerticalScrollIndicator={false} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
          <Txt size={13} color={c.secondary}>
            {person.role === 'curator' ? person.subject : person.subject}
          </Txt>
          <SectionTitle title={person.role === 'curator' ? 'Темы вопросов' : 'Быстрые вопросы'} style={{ marginTop: 14 }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {person.quick.map((q) => (
              <Chip key={q} label={q} onPress={() => setText(`Здравствуйте! У меня вопрос: ${q.toLowerCase()}.`)} />
            ))}
          </View>
          {messages.length ? (
            <Txt size={11} weight="bold" color={c.secondary} upper center style={{ marginTop: 20, marginBottom: 12 }}>
              Сегодня
            </Txt>
          ) : (
            <Txt size={13} color={c.secondary} center style={{ marginTop: 40 }}>
              Напишите первое сообщение. Собеседник ответит в рабочее время.
            </Txt>
          )}
          {messages.map((m) => (
            <View
              key={m.id}
              style={{
                alignSelf: m.mine ? 'flex-end' : 'flex-start',
                maxWidth: '82%',
                backgroundColor: m.mine ? c.primary : c.surface,
                borderRadius: 16,
                padding: 14,
                marginBottom: 12,
                borderWidth: m.mine ? 0 : c.borderWidth,
                borderColor: c.border,
              }}
            >
              <Txt size={13} color={m.mine ? c.onPrimary : c.text}>
                {m.text}
              </Txt>
              <Txt size={10} color={m.mine ? c.onPrimaryMuted : c.secondary} style={{ alignSelf: 'flex-end', marginTop: 8 }}>
                {m.time}
              </Txt>
            </View>
          ))}
        </ScrollView>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: c.surface,
            borderRadius: 16,
            borderWidth: c.borderWidth,
            borderColor: c.border,
            paddingLeft: 14,
            paddingRight: 6,
            marginVertical: 12,
            minHeight: 52,
          }}
        >
          <Feather name="paperclip" size={18} color={c.secondary} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Сообщение…"
            placeholderTextColor={c.secondary}
            onSubmitEditing={send}
            returnKeyType="send"
            accessibilityLabel="Сообщение"
            style={{ flex: 1, fontFamily: fonts.regular, fontSize: fs(14), color: c.text, paddingVertical: 12 }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Отправить"
            onPress={send}
            style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.6 }}
          >
            <Feather name="send" size={18} color={c.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
