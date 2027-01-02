/** Filter row of the public lists. The choice is kept in the address, so Back restores it. */
import { useSearchParams } from 'react-router-dom';
import { groupLabel, toGroup, type Group } from '../../pages/public/catalog';
import { t } from '../../i18n';
import { Chip } from '../ui/Chip';

/** The selected filter, and a way to change it. */
export function useGroup(groups: Group[]) {
  const [params, setParams] = useSearchParams();
  const group = toGroup(params.get('group'), groups);
  const select = (next: Group) => setParams(next === 'all' ? {} : { group: next }, { replace: true });
  return [group, select] as const;
}

export function FilterChips({ groups, value, onChange }: { groups: Group[]; value: Group; onChange: (group: Group) => void }) {
  return (
    <div role="group" aria-label={t('Filter')} className="flex flex-wrap gap-2 sm:gap-3">
      {groups.map((group) => (
        <Chip key={group} selected={group === value} onClick={() => onChange(group)} className="sm:min-w-26">
          {groupLabel(group)}
        </Chip>
      ))}
    </div>
  );
}
