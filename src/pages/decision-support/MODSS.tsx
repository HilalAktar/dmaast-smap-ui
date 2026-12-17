import { Target } from 'lucide-react';
import PlannedModule from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

export default function MODSS() {
  const { t } = useLanguage();
  return (
    <PlannedModule
      icon={Target}
      title={t('planned.modss.title')}
      heading="MO-DSS"
    />
  );
}
