import { Settings } from 'lucide-react';
import PlannedModule from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ManufacturingSim() {
  const { t } = useLanguage();
  return (
    <PlannedModule
      icon={Settings}
      title={t('nav.manufacturingSim')}
      heading={t('nav.manufacturingSim')}
    />
  );
}
