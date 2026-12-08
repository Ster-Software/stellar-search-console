// The overview of a Search Console site: clicks, impressions, CTR and position against the period before, clicks per
// day, and the top queries and pages. Data from main.mjs.
import { useT } from 'stellar';
import { change, number, pathOf, percent, position } from './format.js';
import { DayChart, OverviewSkeleton, Pair, Tile, Tiles, TopTable } from './Overview.jsx';
import { Problem } from './Problem.jsx';
import { useAnswer } from './useCall.js';

/** The answer for this source and range: the skeleton, the problem, or `children(data)`. */
function Loaded({ answer, children }) {
  if (answer.error && !answer.data) return <Problem error={answer.error} onRetry={answer.reload} />;
  if (!answer.data) return <OverviewSkeleton />;
  return children(answer.data);
}

export function SearchConsole({ site, days, round, onOpenUrl }) {
  const t = useT();
  const answer = useAnswer('overview', { site, days }, [site, days, round]);
  return (
    <Loaded answer={answer}>
      {({ totals, previous, series, queries, pages }) => (
        <div className="flex flex-col gap-3">
          <Tiles>
            <Tile label={t('clicks')} value={number(totals.clicks)} delta={change(totals.clicks, previous.clicks)} />
            <Tile label={t('impressions')} value={number(totals.impressions)} delta={change(totals.impressions, previous.impressions)} />
            <Tile label={t('ctr')} value={percent(totals.ctr)} delta={change(totals.ctr, previous.ctr)} />
            <Tile label={t('position')} value={position(totals.position)}
              delta={change(totals.position, previous.position, { lowerIsBetter: true })} />
          </Tiles>
          <DayChart title={t('clicksPerDay')} idle={t('lastDays', { count: days })} series={series} valueKey="clicks"
            format={number}
            detail={(d) => t('scDay', { clicks: number(d.clicks), impressions: number(d.impressions) })} />
          <Pair>
            <TopTable title={t('topQueries')} rows={queries} nameKey="query" empty={t('noData')}
              columns={[{ key: 'clicks', label: t('clicks'), format: number }, { key: 'position', label: t('positionShort'), format: position }]} />
            <TopTable title={t('topPages')} rows={pages} nameKey="page" nameFormat={pathOf} empty={t('noData')}
              onOpen={(row) => onOpenUrl(row.page)}
              columns={[{ key: 'clicks', label: t('clicks'), format: number }, { key: 'impressions', label: t('impressionsShort'), format: number }]} />
          </Pair>
        </div>
      )}
    </Loaded>
  );
}
