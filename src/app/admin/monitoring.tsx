import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Kpi, Panel } from '../../components/admin/parts';
import { Button, Grid, Header, InfoTable, Note, Screen, Txt } from '../../components/ui';
import { ASSISTANT_URL } from '../../lib/assistant';
import { useTheme } from '../../theme/theme';

type Day = { day: string; requests: number; ok: number; rateLimited: number; errors: number; guard: number; promptTokens: number; outputTokens: number };
type Stats = {
  env: string;
  model: string;
  promptVersion: string;
  limits: { perIp: number; windowSec: number; dailyCap: number };
  days: Day[];
  latency: { samples: number; p50: number | null; p95: number | null };
};

const fmt = (n: number) => n.toLocaleString('ru-RU');

export default function AdminMonitoring() {
  const { c } = useTheme();
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`${ASSISTANT_URL}/api/stats`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setS(await r.json());
    } catch (e) {
      setErr((e as Error).message || 'нет связи');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const today = s?.days[0];
  const week = s?.days.reduce(
    (a, d) => ({ requests: a.requests + d.requests, tokens: a.tokens + d.promptTokens + d.outputTokens, errors: a.errors + d.errors }),
    { requests: 0, tokens: 0, errors: 0 },
  );

  return (
    <Screen wide>
      <Header back={false} title="Мониторинг ассистента" subtitle="Данные сервиса на Vercel (Upstash Redis), обновляются каждые 30 секунд" right={<Button title={busy ? 'Обновляю…' : 'Обновить'} variant="secondary" onPress={load} />} />
      {err ? <Note tone="warning" title="Сервис недоступен" text={`${ASSISTANT_URL}/api/stats: ${err}`} /> : null}
      {s && today && week ? (
        <>
          <Grid min={200} max={4}>
            <Kpi n={fmt(today.requests)} label="Запросов сегодня" hint={`лимит ${fmt(s.limits.dailyCap)} в сутки`} />
            <Kpi n={s.latency.p50 != null ? `${(s.latency.p50 / 1000).toFixed(1)} с` : '—'} label="Задержка p50" hint={`по ${s.latency.samples} последним ответам`} tone="success" />
            <Kpi n={s.latency.p95 != null ? `${(s.latency.p95 / 1000).toFixed(1)} с` : '—'} label="Задержка p95" hint="порог алерта 8 с" tone={s.latency.p95 != null && s.latency.p95 > 8000 ? 'danger' : 'success'} />
            <Kpi n={fmt(today.errors)} label="Ошибок сегодня" hint={`отказов по лимитам: ${today.rateLimited}`} tone={today.errors ? 'danger' : 'success'} />
          </Grid>
          <Grid min={340} max={2} gap={16}>
            <Panel title="Последние 7 дней">
              {s.days.map((d) => (
                <View key={d.day} style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
                  <Txt size={13} style={{ width: 96 }}>
                    {d.day.slice(5).split('-').reverse().join('.')}
                  </Txt>
                  <Txt size={13} style={{ flex: 1 }}>
                    {fmt(d.requests)} запр.
                  </Txt>
                  <Txt size={13} color={c.secondary} style={{ flex: 1 }}>
                    {fmt(d.promptTokens + d.outputTokens)} токенов
                  </Txt>
                  <Txt size={13} color={d.errors ? c.danger : c.secondary} style={{ width: 72, textAlign: 'right' }}>
                    {d.errors} ош.
                  </Txt>
                </View>
              ))}
            </Panel>
            <Panel title="Конфигурация">
              <InfoTable
                rows={[
                  { label: 'Окружение', value: s.env },
                  { label: 'Модель', value: s.model },
                  { label: 'Версия промпта', value: s.promptVersion },
                  { label: 'Лимит на IP', value: `${s.limits.perIp} за ${s.limits.windowSec / 60} мин` },
                  { label: 'За неделю', value: `${fmt(week.requests)} запросов, ${fmt(week.tokens)} токенов` },
                  { label: 'Срабатываний защиты промпта', value: String(s.days.reduce((a, d) => a + d.guard, 0)) },
                ]}
              />
            </Panel>
          </Grid>
        </>
      ) : !err ? (
        <Txt color={c.secondary}>Загружаю…</Txt>
      ) : null}
    </Screen>
  );
}
