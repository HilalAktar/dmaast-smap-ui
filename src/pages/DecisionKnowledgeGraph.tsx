import { Share2 } from 'lucide-react';
import PlannedModule from '../components/shared/PlannedModule';
import { useLanguage } from '../contexts/LanguageContext';

export default function DecisionKnowledgeGraph() {
  const { t } = useLanguage();
  return (
    <PlannedModule
      icon={Share2}
      title={t('nav.knowledgeGraph')}
      heading={`${t('nav.knowledgeGraph')} (DKG)`}
    />
  );
}
