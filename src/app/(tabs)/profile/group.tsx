import { useGoBack } from '../../../components/useGoBack';
import { useState } from 'react';
import { Button, Gap, Header, Label, Note, Screen, Select } from '../../../components/ui';
import { groups, semesters } from '../../../data/mock';
import { useStore } from '../../../state/store';

export default function Group() {
  const goBack = useGoBack();
  const { group, setGroup, semester, setSemester } = useStore();
  const [g, setG] = useState(group);
  const [s, setS] = useState(semester);
  const gInfo = groups.find((x) => x.id === g) ?? groups[0];
  const sInfo = semesters.find((x) => x.id === s) ?? semesters[0];

  return (
    <Screen>
      <Header title="Группа и семестр" subtitle="Данные влияют на расписание" />
      <Label>Группа</Label>
      <Select value={gInfo.id} hint={`${gInfo.program} • ${gInfo.course} курс`} title="Группа" options={groups.map((x) => x.id)} onChange={setG} />
      <Label>Семестр</Label>
      <Select value={sInfo.title} hint={sInfo.hint} title="Семестр" options={semesters.map((x) => x.title)} onChange={(t) => setS(semesters.find((x) => x.title === t)!.id)} />
      <Gap h={24} />
      <Note title="Расписание обновится" text="После изменения группы или семестра проверьте свои занятия и дедлайны." />
      <Button
        title="Сохранить выбор"
        style={{ marginTop: 40 }}
        onPress={() => {
          setGroup(g);
          setSemester(s);
          goBack();
        }}
      />
    </Screen>
  );
}
