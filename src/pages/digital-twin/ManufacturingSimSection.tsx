import { Settings } from 'lucide-react';
import { PlannedNotice } from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

/** Manufacturing DT sayfasinin Simulasyon sekmesi. Icerigi planlaniyor; uydurma veri konmaz. */
export default function ManufacturingSimSection() {
  const { t } = useLanguage();
  return <PlannedNotice icon={Settings} heading={t('nav.manufacturingSim')} />;
}
