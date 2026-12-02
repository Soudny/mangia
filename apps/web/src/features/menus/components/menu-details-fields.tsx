import { useT } from '@/shared/i18n/use-i18n';

type Meta = { name: string; description: string };

type Props = {
  meta: Meta;
  isPublic: boolean;
  onMetaChange: (meta: Meta) => void;
  onPublicChange: (isPublic: boolean) => void;
};

export function MenuDetailsFields({ meta, isPublic, onMetaChange, onPublicChange }: Props) {
  const t = useT();
  return (
    <div className="card space-y-3 p-4">
      <input
        className="input text-lg font-semibold"
        aria-label={t('menus.name')}
        value={meta.name}
        onChange={(event) => {
          onMetaChange({ ...meta, name: event.target.value });
        }}
      />
      <input
        className="input"
        aria-label={t('menus.note')}
        placeholder={t('menus.notePlaceholder')}
        value={meta.description}
        onChange={(event) => {
          onMetaChange({ ...meta, description: event.target.value });
        }}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) => {
            onPublicChange(event.target.checked);
          }}
        />
        <span className="font-semibold">{t('menus.visible')}</span>
        <span className="text-muted">· {t('menus.visibleHelp')}</span>
      </label>
    </div>
  );
}
