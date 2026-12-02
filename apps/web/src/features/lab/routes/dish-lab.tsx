import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishLabDetails } from '@mangia/contracts/lab';
import { DishLabHeader } from '../components/dish-lab-header';
import { RecordsTable } from '../components/records-table';
import { CookLogPanel } from './cook-log-panel';
import { DishCookList } from './dish-cook-list';
import { MatchupList } from './matchup-list';
import { MatchupPanel } from './matchup-panel';

type Props = { lab: DishLabDetails };

const COOKS_PER_MATCHUP = 2;

export function DishLab({ lab }: Props) {
  const t = useT();
  const [isLogging, setIsLogging] = useState(false);
  return (
    <div className="max-w-4xl">
      <DishLabHeader dishId={lab.dishId} dishName={lab.dishName}>
        {!isLogging && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setIsLogging(true);
            }}
          >
            {t('lab.logCook')}
          </button>
        )}
      </DishLabHeader>
      {isLogging ? (
        <div className="mb-8">
          <CookLogPanel
            fixedDishId={lab.dishId}
            onLogged={() => {
              setIsLogging(false);
            }}
          />
        </div>
      ) : null}
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-semibold">{t('lab.cooks')}</h2>
            <DishCookList cookLogs={lab.cookLogs} />
          </section>
          <section>
            <h2 className="mb-1 font-semibold">{t('lab.matchup')}</h2>
            <p className="mb-3 text-sm text-muted">{t('lab.matchupHelp')}</p>
            {lab.cookLogs.length < COOKS_PER_MATCHUP ? (
              <p className="text-sm text-muted">{t('lab.needTwo')}</p>
            ) : (
              <MatchupPanel cookLogs={lab.cookLogs} />
            )}
          </section>
          <section>
            <h2 className="mb-3 font-semibold">{t('lab.matchups')}</h2>
            <MatchupList matchups={lab.matchups} cookLogs={lab.cookLogs} />
          </section>
        </div>
        <aside>
          <h2 className="mb-1 font-semibold">{t('lab.records')}</h2>
          <p className="mb-3 text-xs text-muted">{t('lab.recordsHelp')}</p>
          <div className="card p-4">
            <RecordsTable records={lab.records} />
          </div>
        </aside>
      </div>
    </div>
  );
}
