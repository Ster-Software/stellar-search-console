// The bar over the panel: what it shows (a select), the period (7, 28 or 90 days), refresh, and the ⋮ menu.
import { useT } from 'stellar';
import { IconButton, Menu, SegmentedControl, Select } from 'stellar/ui';

export const RANGES = [7, 28, 90];

export function Bar({ label, value, options, onChange, days, onDays, onRefresh, menu }) {
  const t = useT();
  return (
    <div className="flex h-11 min-w-0 shrink-0 items-center gap-1.5 border-b border-border px-2">
      <div className="min-w-0 flex-1">
        <Select label={label} value={value} options={options} onChange={onChange} />
      </div>
      <SegmentedControl label={t('range')} value={String(days)} onChange={(v) => onDays(Number(v))}
        options={RANGES.map((n) => ({ value: String(n), label: t('daysShort', { count: n }) }))} />
      <IconButton size="sm" icon="RotateCw" title={t('refresh')} tooltip={false} onClick={onRefresh} />
      <Menu items={menu}
        trigger={({ toggle }) => <IconButton size="sm" icon="EllipsisVertical" title={t('menu')} tooltip={false} onClick={toggle} />} />
    </div>
  );
}
