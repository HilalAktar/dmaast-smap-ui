import { Play } from 'lucide-react';
import { PlannedNotice } from '../../components/shared/PlannedModule';
import { useLanguage } from '../../contexts/LanguageContext';

/** Value Chain DT sayfasinin Simulasyon sekmesi. Icerigi planlaniyor; uydurma veri konmaz. */
export default function ValueChainSimSection() {
  const { t } = useLanguage();
  return <PlannedNotice icon={Play} heading={t('nav.valueChainSim')} />;
}
