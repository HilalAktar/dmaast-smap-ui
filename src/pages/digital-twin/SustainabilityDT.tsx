import { Leaf } from 'lucide-react';
import PlannedModule from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

export default function SustainabilityDT() {
  // Tek ad: menu, admin paneli ve sayfa basligi ayni ("Sustainability Assessment").
  const { t } = useLanguage();
  return (
    <PlannedModule
      icon={Leaf}
      title={t('nav.sustainability')}
      heading={t('nav.sustainability')}
      reason={t('planned.sustainability.reason')}
    />
  );
}
