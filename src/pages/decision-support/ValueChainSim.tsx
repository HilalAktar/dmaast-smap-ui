import { Play } from 'lucide-react';
import PlannedModule from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ValueChainSim() {
  const { t } = useLanguage();
  return (
    <PlannedModule
      icon={Play}
      title={t('nav.valueChainSim')}
      heading={t('nav.valueChainSim')}
    />
  );
}
