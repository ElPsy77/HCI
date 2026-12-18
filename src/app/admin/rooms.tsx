import { useState } from 'react';
import { View } from 'react-native';
import { Empty, Panel, Split } from '../../components/admin/parts';
import { DayPicker, TimeChips } from '../../components/pickers';
import { Badge, Button, Chip, Header, Input, Label, Screen, Txt } from '../../components/ui';
import { closureReasons, isKnownRoom, roomInfo } from '../../data/model';
import { addDays, at, relDateTime, startOfDay } from '../../lib/time';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

const times = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

export default function AdminRooms() {
  const { c } = useTheme();
  const { closures, saveClosure, deleteClosure, now } = useStore();
  const [room, setRoom] = useState('');
  const [day, setDay] = useState(startOfDay(now));
  const [mode, setMode] = useState<'days' | 'hours'>('days');
  const [days, setDays] = useState(1);
  const [from, setFrom] = useState('14:00');
  const [to, setTo] = useState('16:00');
  const [reason, setReason] = useState(closureReasons[0]);
  const [custom, setCustom] = useState('');
  const known = isKnownRoom(room.trim());
  const start = mode === 'days' ? day : at(day, from);
  const end = mode === 'days' ? addDays(day, days) : at(day, to);
  const ok = known && end > start && (reason !== 'Другое' || custom.trim());

  const sorted = [...closures].sort((a, b) => a.from.localeCompare(b.from));
  const current = sorted.filter((x) => new Date(x.to) > now);
  const past = sorted.filter((x) => new Date(x.to) <= now).reverse();

  return (
    <Screen wide>
      <Header back={false} title="Аудитории" subtitle="Закрытие на ремонт, мероприятие или экзамен — аудитория пропадёт из свободных у студентов" />
      <Split
        left={
          <Panel title="Закрыть аудиторию">
            <Label>Аудитория</Label>
            <Input value={room} onChangeText={setRoom} placeholder="Номер, например 305" keyboardType="number-pad" />
            {room.trim() ? (
              <Txt size={12} color={known ? c.secondary : c.danger} style={{ marginTop: 4 }}>
                {known ? `${roomInfo(room.trim()).title} • ${roomInfo(room.trim()).floor} этаж` : 'Такой аудитории нет на планах'}
              </Txt>
            ) : null}
            <Label>С какого дня</Label>
            <DayPicker value={day} onChange={setDay} days={30} from={now} />
            <Label>На сколько</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="Несколько часов" active={mode === 'hours'} onPress={() => setMode('hours')} />
              {[1, 3, 7, 14].map((d) => (
                <Chip
                  key={d}
                  label={d === 1 ? 'Весь день' : `${d} дн.`}
                  active={mode === 'days' && days === d}
                  onPress={() => {
                    setMode('days');
                    setDays(d);
                  }}
                />
              ))}
            </View>
            {mode === 'hours' ? (
              <>
                <Label>С</Label>
                <TimeChips value={from} onChange={setFrom} options={times} />
                <Label>До</Label>
                <TimeChips value={to} onChange={setTo} options={[...times.slice(1), '20:00']} />
              </>
            ) : null}
            <Label>Причина</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {closureReasons.map((r) => (
                <Chip key={r} label={r} active={reason === r} onPress={() => setReason(r)} />
              ))}
            </View>
            {reason === 'Другое' ? (
              <View style={{ marginTop: 10 }}>
                <Input value={custom} onChangeText={setCustom} placeholder="Укажите причину" />
              </View>
            ) : null}
            <Txt size={12} color={c.secondary} style={{ marginTop: 14 }}>
              {end > start ? `${relDateTime(start, now)} – ${relDateTime(end, now)}` : 'Время окончания должно быть позже начала'}
            </Txt>
            <Button
              title="Закрыть аудиторию"
              icon="lock"
              disabled={!ok}
              style={{ marginTop: 16 }}
              onPress={() => {
                saveClosure({ roomId: room.trim(), from: start.toISOString(), to: end.toISOString(), reason: reason === 'Другое' ? custom.trim() : reason });
                setRoom('');
                setCustom('');
              }}
            />
          </Panel>
        }
        right={
          <View style={{ gap: 18 }}>
            <Panel title={`Сейчас и впереди • ${current.length}`}>
              {current.length ? (
                current.map((x, i) => {
                  const live = new Date(x.from) <= now;
                  return (
                    <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                      <View style={{ width: 54, height: 44, borderRadius: 12, backgroundColor: live ? c.warningSoft : c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                        <Txt size={15} weight="bold">
                          {x.roomId}
                        </Txt>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                          <Txt size={14} weight="semibold">
                            {x.reason}
                          </Txt>
                          {live ? <Badge label="Закрыта" tone="warning" /> : null}
                        </View>
                        <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>
                          {relDateTime(new Date(x.from), now)} – {relDateTime(new Date(x.to), now)}
                        </Txt>
                      </View>
                      <Button small variant="secondary" title="Открыть" onPress={() => deleteClosure(x.id)} />
                    </View>
                  );
                })
              ) : (
                <Empty text="Все аудитории открыты." />
              )}
            </Panel>
            {past.length ? (
              <Panel title="Прошедшие">
                {past.slice(0, 8).map((x, i) => (
                  <Txt key={x.id} size={13} color={c.secondary} style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                    {x.roomId} • {x.reason} • {relDateTime(new Date(x.from), now)}
                  </Txt>
                ))}
              </Panel>
            ) : null}
          </View>
        }
      />
    </Screen>
  );
}
