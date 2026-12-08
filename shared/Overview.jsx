// The pieces of an overview, the same for Search Console and Analytics and in the style of the Obelisk dashboard: a
// row of tiles (a number, its change against the period before), a bar chart per day, and top lists as tables.
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from 'stellar/ui';
import { barHeights, dayLabel } from './format.js';

const TONES = { success: 'text-success', destructive: 'text-destructive', muted: 'text-muted-foreground' };

/** One number with its label and, in colour, how it changed. */
export function Tile({ label, value, delta, note }) {
  return (
    <Card size="sm" className="min-w-0">
      <CardHeader>
        <CardDescription className="truncate">{label}</CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-0.5">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {(delta || note) && (
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {delta && <span className={TONES[delta.tone]}>{delta.text}</span>}
            {delta && note ? ' ' : ''}
            {note}
          </span>
        )}
      </CardContent>
    </Card>
  );
}

export const Tiles = ({ children }) => <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">{children}</div>;

/** `series[key]` per day as bars; the day under the pointer is named in the description by `detail(day)`. */
export function DayChart({ title, idle, series, valueKey, detail, format }) {
  const [hover, setHover] = useState(null);
  const heights = barHeights(series, valueKey);
  const day = hover === null ? null : series[hover];
  const max = Math.max(0, ...series.map((d) => Number(d[valueKey]) || 0));
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="truncate tabular-nums">{day ? detail(day) : idle}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground tabular-nums">{format(max)}</span>
        <div className="flex h-28 items-end gap-px border-b border-border" role="img" aria-label={title}
          onMouseLeave={() => setHover(null)}>
          {heights.map((height, i) => (
            <div key={series[i].date} className="flex h-full min-w-0 flex-1 items-end" onMouseEnter={() => setHover(i)}>
              <div className={`w-full rounded-t-sm bg-primary transition-opacity ${hover !== null && hover !== i ? 'opacity-40' : ''}`}
                style={{ height: `${height}%` }} />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{dayLabel(series[0]?.date)}</span>
          <span>{dayLabel(series[series.length - 1]?.date)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * A top list: `columns` [{ key, label, format }] after the first, which is the name; a row with `onOpen` opens
 * (a page in the browser).
 */
export function TopTable({ title, rows, nameKey, nameFormat = (v) => v, columns, empty, onOpen }) {
  return (
    <Card size="sm" className="min-w-0">
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent className="min-w-0">
        {rows.length ? (
          <table className="w-full table-fixed border-collapse text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="py-1 pr-2 text-left font-normal" />
                {columns.map((c) => <th key={c.key} className="w-20 py-1 pl-2 text-right font-normal">{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[nameKey]} className="border-t border-border">
                  <td className="truncate py-1.5 pr-2">
                    {onOpen
                      ? <button type="button" className="max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left text-foreground hover:underline" onClick={() => onOpen(row)}>{nameFormat(row[nameKey])}</button>
                      : nameFormat(row[nameKey]) || '—'}
                  </td>
                  {columns.map((c) => <td key={c.key} className="py-1.5 pl-2 text-right tabular-nums text-muted-foreground">{c.format(row[c.key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="m-0 text-muted-foreground">{empty}</p>}
      </CardContent>
    </Card>
  );
}

/** Two cards side by side when there is room. */
export const Pair = ({ children }) => <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">{children}</div>;

/** While the overview loads: its shape. */
export function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Tiles>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[92px] rounded-xl" />)}</Tiles>
      <Skeleton className="h-[220px] rounded-xl" />
      <Pair>
        <Skeleton className="h-[320px] rounded-xl" />
        <Skeleton className="h-[320px] rounded-xl" />
      </Pair>
    </div>
  );
}
