import { Segment } from './ui';
import { STRENGTH_DESC, STRENGTH_LABEL } from '../game/rules';
import type { Strength } from '../store/types';

export function StrengthSelector({ value, onChange }: { value: Strength; onChange: (s: Strength) => void }) {
  const opts = (['soft', 'normal', 'strong'] as Strength[]).map((s) => ({ value: s, label: STRENGTH_LABEL[s], sub: STRENGTH_DESC[s] }));
  return <Segment label="블라인드 강도" options={opts} value={value} onChange={onChange} />;
}
