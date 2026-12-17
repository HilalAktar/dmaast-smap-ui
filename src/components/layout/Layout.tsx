import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import HeaderActions from './HeaderActions';
import Sidebar from './Sidebar';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { config: companyConfig } = useCompany();
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  // Belge kaydigi icin yeni sayfa, oncekinin kaldigi yerden acilmasin.
  // Suslu parantez sart: yeni tarayicilarda scrollTo Promise dondurur, React onu
  // temizlik islevi sanip sayfa degisince coker.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      {/* overflow-hidden/auto YOK: kaydirma kabi olusur, icerideki sticky ogeler calismaz */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="lg:hidden sticky top-0 z-30 flex items-center gap-x-1.5 sm:gap-x-2 px-2 sm:px-4 py-2 bg-white border-b border-surface-200">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-surface-500 hover:bg-surface-100 rounded-lg"
            aria-label={t('nav.openMenu')}
          >
            <Menu className="w-6 h-6" />
          </button>
          {/* Sigmayan etiket ikinci satira duser ve gizlenir: cubuk en buyuk yazida da tek
              satir kalir (sozluk seridi bu yukseklige gore durur). Etiket menude de yazar. */}
          <div className="min-w-0 flex-1 h-8 sm:h-10 flex flex-wrap content-start items-center gap-x-1.5 sm:gap-x-2 overflow-hidden">
            <img
              src="/dmaast_logo.png"
              alt="SMAP Logo"
              className="w-8 h-8 sm:w-10 sm:h-10"
            />
            <span className="hidden sm:inline font-semibold text-surface-900">SMAP</span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${companyConfig.accent}`}
              title={t('app.useCaseOf', { company: companyConfig.label })}
            >
              <span className="sm:hidden">{companyConfig.label}</span>
              <span className="hidden sm:inline">{t('app.useCaseOf', { company: companyConfig.label })}</span>
            </span>
          </div>
          <div className="flex flex-shrink-0 items-center gap-0.5 sm:gap-2">
            <HeaderActions />
          </div>
        </div>
        {/* pb-20: sabit "hizli islemler" dugmesi sayfanin son satirini ortmesin */}
        <main className="flex-1 min-w-0 pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
