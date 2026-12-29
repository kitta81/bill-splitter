import {
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  NativeSelect,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { ResultCard } from './components/ResultCard';
import {
  calcSplit,
  divisiblePeopleCounts,
  formatDivisiblePeople,
  formatManYen,
  formatThousandYenBills,
  formatYen,
  surplusRatioPercent,
} from './domain/logic';
import { loadInputs, saveInputs } from './domain/storage';
import { PEOPLE_PRESETS, ROUNDING_UNITS, defaultInputs, type CalcInputs } from './domain/types';

export default function App() {
  const [inputs, setInputs] = useState<CalcInputs>(() => loadInputs());

  useEffect(() => {
    saveInputs(inputs);
  }, [inputs]);

  function update(key: keyof CalcInputs) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.currentTarget.value;
      setInputs((prev) => ({ ...prev, [key]: value }));
    };
  }

  const result = calcSplit(inputs.total, inputs.people, inputs.unit);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>割り勘計算ツール</Title>
            <Text c="dimmed">
              合計金額と人数を入力すると、1人あたりの金額を即計算します。端数は選んだ単位で切り上げ、集まる金額と余りも表示します。入力はブラウザの
              localStorage に保存され、再訪時に復元されます。
            </Text>
          </div>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                合計金額と人数
              </Title>
              <Group grow>
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={0}
                  label="合計金額（円）"
                  aria-label="合計金額（円）"
                  value={inputs.total}
                  onChange={update('total')}
                />
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={1}
                  label="人数"
                  aria-label="人数"
                  value={inputs.people}
                  onChange={update('people')}
                />
              </Group>
              <Group gap="xs" role="group" aria-label="人数プリセット">
                {PEOPLE_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    size="xs"
                    variant={inputs.people === String(preset) ? 'filled' : 'default'}
                    aria-pressed={inputs.people === String(preset)}
                    onClick={() => setInputs((prev) => ({ ...prev, people: String(preset) }))}
                  >
                    {preset}人
                  </Button>
                ))}
              </Group>
              <NativeSelect
                label="端数処理（1人あたりを切り上げる単位）"
                aria-label="端数処理単位"
                value={inputs.unit}
                onChange={update('unit')}
                data={ROUNDING_UNITS.map((unit) => ({
                  value: String(unit),
                  label: `${unit}円単位で切り上げ`,
                }))}
              />
              {result === null && (
                <Text c="red" size="sm" role="alert">
                  合計金額は1円以上、人数は1人以上の整数で入力してください。
                </Text>
              )}
              <ResultCard
                copyable
                label="割り勘計算の結果"
                rows={[
                  {
                    label: '1人あたり',
                    value: result ? formatYen(result.perPerson) : '—',
                    emphasized: true,
                  },
                  {
                    label: '1人あたり（千円札換算）',
                    value: result ? formatThousandYenBills(result.perPerson) : '—',
                  },
                  {
                    label: '集まる金額',
                    value: result ? formatYen(result.collected) : '—',
                    emphasized: true,
                  },
                  {
                    label: '余り',
                    value: result ? formatYen(result.surplus) : '—',
                  },
                  {
                    label: '合計金額を超える割合',
                    value: result
                      ? `${surplusRatioPercent(result.surplus, result.total).toFixed(1)}%`
                      : '—',
                  },
                  {
                    label: '割り切れる人数（2〜10人）',
                    value: result
                      ? formatDivisiblePeople(divisiblePeopleCounts(result.total))
                      : '—',
                  },
                  {
                    label: '合計金額',
                    value: result ? formatYen(result.total) : '—',
                  },
                  {
                    label: '合計金額（万円換算）',
                    value: result ? formatManYen(result.total) : '—',
                  },
                  {
                    label: '人数',
                    value: result ? `${result.people}人` : '—',
                  },
                ]}
              />
              <Text c="dimmed" size="sm">
                1人あたりは端数処理単位で切り上げます。余りは集まる金額から合計金額を引いた分で、超える割合は余りを合計金額で割ったものです。
              </Text>
            </Stack>
          </Card>

          <Button variant="default" onClick={() => setInputs(defaultInputs())}>
            初期値に戻す
          </Button>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
