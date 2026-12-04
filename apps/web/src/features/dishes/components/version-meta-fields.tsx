import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { VERSION_STATUSES, type VersionStatus } from '@mangia/contracts/cookbook';
import type { VersionDetails } from '@mangia/contracts/dishes';
import type { VersionMeta } from '../model/version-changes';

type Props = { register: UseFormRegister<VersionMeta>; version: VersionDetails };

export function VersionMetaFields({ register, version }: Props) {
  const t = useT();
  const isLocked = (status: VersionStatus) => version.isMain && status !== 'active';
  return (
    <div className="card grid gap-4 p-4 sm:grid-cols-[1fr_10rem_7rem_8rem]">
      <div>
        <label className="label" htmlFor="v-name">
          {t('versions.name')}
        </label>
        <input id="v-name" className="input" {...register('name')} />
        {version.parentVersionName ? (
          <p className="mt-1 text-xs text-muted">{t('versions.copiedFrom', { name: version.parentVersionName })}</p>
        ) : null}
      </div>
      <div>
        <label className="label" htmlFor="v-status">
          {t('versions.status')}
        </label>
        <select id="v-status" className="input" {...register('status')}>
          {VERSION_STATUSES.map((status) => (
            <option key={status} value={status} disabled={isLocked(status)}>
              {t(`status.${status}`)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="v-servings">
          {t('versions.servings')}
        </label>
        <input id="v-servings" className="input" inputMode="numeric" {...register('servings')} />
      </div>
      <div>
        <label className="label" htmlFor="v-make-ahead">
          {t('timing.makeAhead')}
        </label>
        <input
          id="v-make-ahead"
          className="input"
          placeholder={t('timing.makeAheadPlaceholder')}
          aria-describedby="v-make-ahead-help"
          {...register('makeAhead')}
        />
      </div>
      <p id="v-make-ahead-help" className="text-xs text-muted sm:col-span-4">
        {t('timing.makeAheadHelp')}
      </p>
    </div>
  );
}
