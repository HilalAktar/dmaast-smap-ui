import { useParams } from 'react-router-dom';
import { useCompany } from '../contexts/CompanyContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useRole } from '../contexts/RoleContext';
import { APP_PAGES, getPageSections, isPageVisible, loadAdminConfig } from '../data/adminConfig';

export interface PageTab {
  id: string;
  to: string;
  label: string;
}

export const OVERVIEW_TAB = 'overview';

/**
 * Bir ikiz sayfasinin sekmeleri: genel bakis + o sayfaya bagli bolumler
 * (lojistik, simulasyon). Bolum, admin panelinde o rol icin kapatilmissa ya da
 * rolun izni yoksa sekme hic cizilmez.
 *
 * `active` adresteki sekmedir; `isKnown` false ise adres bu kullaniciya kapali
 * ya da var olmayan bir sekmeyi gosteriyordur, sayfa genel bakisa yonlendirir.
 */
export function usePageTabs(pageKey: string) {
  const { tab } = useParams();
  const { t } = useLanguage();
  const { role, hasPermission } = useRole();
  const { company } = useCompany();

  const page = APP_PAGES.find((p) => p.key === pageKey)!;
  const config = loadAdminConfig(company);

  const tabs: PageTab[] = [
    { id: OVERVIEW_TAB, to: page.path, label: t('dt.tab.overview') },
    ...getPageSections(pageKey)
      .filter((s) => isPageVisible(config, role, s.key) && (!s.permission || hasPermission(s.permission)))
      .map((s) => ({ id: s.tab!, to: s.path, label: t(`dt.tab.${s.tab!}`) })),
  ];

  const active = tab ?? OVERVIEW_TAB;
  return { tabs, active, basePath: page.path, isKnown: tabs.some((x) => x.id === active) };
}
