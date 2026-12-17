import { useState } from 'react';
import {
  HelpCircle,
  Book,
  Video,
  FileText,
  Download,
  Search,
  ChevronRight,
  Play,
  Mail,
  Phone,
  AlertTriangle,
  ShieldAlert,
  XCircle,
  RefreshCw,
  Lock,
  ServerCrash,
  FileWarning,
  User,
  Building2,
  ExternalLink,
} from 'lucide-react';
import Header from '../components/layout/Header';
import { useLanguage } from '../contexts/LanguageContext';
import { useRole, type UserRole } from '../contexts/RoleContext';
import type { MessageKey } from '../i18n/translate';

/*
 * Metinler src/i18n/messages/help.ts'te `help.res.<id>`, `help.contact.<id>`,
 * `help.ts.<id>` ve `help.faq.<id>` anahtarlarindadir; burada yalnizca yapi durur.
 * Kisiler ve baglantilar yer tutucudur (IDE incelemesi, 10 Aralik 2026).
 */
const resources = [
  { id: '1', type: 'guide', url: '#' },
  { id: '2', type: 'video', url: '#' },
  { id: '3', type: 'manual', url: '#' },
  { id: '4', type: 'guide', url: '#' },
  { id: '5', type: 'video', url: '#' },
  { id: '6', type: 'manual', url: '#' },
] as const;

interface SupportContact {
  id: 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6';
  name: string;
  company: 'JPB' | 'KAM';
  email: string;
  phone: string;
  visibleTo: UserRole[];
}

const supportContacts: SupportContact[] = [
  { id: 'c1', name: 'Thomas Richter', company: 'JPB', email: 't.richter@jpb-digital.de', phone: '+49 30 1234 5001', visibleTo: ['engineer', 'developer', 'admin', 'superuser'] },
  { id: 'c2', name: 'Anna Becker', company: 'JPB', email: 'a.becker@jpb-digital.de', phone: '+49 30 1234 5002', visibleTo: ['manager', 'admin', 'superuser'] },
  { id: 'c3', name: 'Markus Weber', company: 'JPB', email: 'm.weber@jpb-digital.de', phone: '+49 30 1234 5003', visibleTo: ['operator', 'manager', 'engineer', 'admin', 'superuser'] },
  { id: 'c4', name: 'Laura Hoffmann', company: 'KAM', email: 'l.hoffmann@kam-analytics.de', phone: '+49 89 9876 4001', visibleTo: ['engineer', 'developer', 'manager', 'admin', 'superuser'] },
  { id: 'c5', name: 'Stefan Braun', company: 'KAM', email: 's.braun@kam-analytics.de', phone: '+49 89 9876 4002', visibleTo: ['engineer', 'developer', 'admin', 'superuser'] },
  { id: 'c6', name: 'Katrin Schulz', company: 'KAM', email: 'k.schulz@kam-analytics.de', phone: '+49 89 9876 4003', visibleTo: ['operator', 'manager', 'engineer', 'developer', 'admin', 'superuser'] },
];

interface TroubleshootingEntry {
  id: 't1' | 't2' | 't3' | 't4' | 't5' | 't6';
  steps: MessageKey[];
  contactId: SupportContact['id'];
  icon: React.ElementType;
}

const troubleshootingEntries: TroubleshootingEntry[] = [
  { id: 't1', steps: ['help.ts.t1.s1', 'help.ts.t1.s2', 'help.ts.t1.s3'], contactId: 'c1', icon: ServerCrash },
  { id: 't2', steps: ['help.ts.t2.s1', 'help.ts.t2.s2', 'help.ts.t2.s3', 'help.ts.t2.s4'], contactId: 'c5', icon: FileWarning },
  { id: 't3', steps: ['help.ts.t3.s1', 'help.ts.t3.s2', 'help.ts.t3.s3'], contactId: 'c3', icon: RefreshCw },
  { id: 't4', steps: ['help.ts.t4.s1', 'help.ts.t4.s2', 'help.ts.t4.s3'], contactId: 'c2', icon: Lock },
  { id: 't5', steps: ['help.ts.t5.s1', 'help.ts.t5.s2', 'help.ts.t5.s3', 'help.ts.t5.s4'], contactId: 'c4', icon: AlertTriangle },
  { id: 't6', steps: ['help.ts.t6.s1', 'help.ts.t6.s2', 'help.ts.t6.s3', 'help.ts.t6.s4'], contactId: 'c5', icon: XCircle },
];

/** Projenin resmi tanitim sitesi */
const PROJECT_WEBSITE = 'https://dmaast.eu/';

const faqIds = ['1', '2', '3', '4'] as const;

const tabs = ['resources', 'faq', 'troubleshooting', 'contact'] as const;

/** "?" yardim simgesi gercekten bulunan sayfalar */
const helpIconSections: MessageKey[] = [
  'nav.valueChain',
  'nav.logistics',
  'nav.product',
  'nav.alertCenter',
  'nav.glossary',
];

export default function HelpCenter() {
  const { t, locale } = useLanguage();
  const { role } = useRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('resources');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [expandedTroubleshooting, setExpandedTroubleshooting] = useState<string | null>(null);

  const typeConfig = {
    manual: { icon: Book, color: 'text-blue-600', bg: 'bg-blue-50' },
    video: { icon: Video, color: 'text-red-600', bg: 'bg-red-50' },
    guide: { icon: FileText, color: 'text-green-600', bg: 'bg-green-50' },
  };

  // Arama ekranda gorunen (cevrilmis) metinde yapilir
  const matches = (...keys: MessageKey[]) => {
    const query = searchQuery.trim().toLocaleLowerCase(locale);
    return !query || keys.some((key) => t(key).toLocaleLowerCase(locale).includes(query));
  };

  const filteredResources = resources.filter((r) => matches(`help.res.${r.id}.title`, `help.res.${r.id}.desc`));
  const showProjectCard = matches('help.project.title', 'help.project.desc', 'help.project.visit');
  const filteredFaqs = faqIds.filter((id) => matches(`help.faq.${id}.q`, `help.faq.${id}.a`));
  const filteredContacts = supportContacts.filter((c) => c.visibleTo.includes(role));
  const filteredTroubleshooting = troubleshootingEntries.filter((e) =>
    matches(`help.ts.${e.id}.error`, `help.ts.${e.id}.cause`),
  );

  const noResults = (
    <p className="bg-white rounded-xl shadow-card p-8 text-center text-sm text-surface-500">{t('help.noResults')}</p>
  );

  const [contextBefore, contextAfter] = t('help.context.body').split('{icon}');

  return (
    <div className="min-h-screen">
      <Header title={t('nav.helpTraining')} subtitle={t('help.subtitle')} />

      <div className="p-4 lg:p-6 space-y-6">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-6 lg:p-8 text-white">
          <h2 className="text-2xl font-bold mb-2">{t('help.heroTitle')}</h2>
          <p className="text-primary-100 mb-6">
            {t('help.heroBody')}
          </p>

          <div className="relative max-w-xl">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              placeholder={t('help.searchPlaceholder')}
              aria-label={t('help.searchPlaceholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg text-surface-900 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>

        <div className="flex gap-2 border-b border-surface-200 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-surface-600 hover:text-surface-900'
              }`}
            >
              {t(`help.tab.${tab}`)}
            </button>
          ))}
        </div>

        {activeTab === 'resources' && filteredResources.length === 0 && !showProjectCard && noResults}
        {activeTab === 'faq' && filteredFaqs.length === 0 && noResults}
        {activeTab === 'troubleshooting' && filteredTroubleshooting.length === 0 && noResults}

        {activeTab === 'resources' && showProjectCard && (
          <section className="bg-white rounded-xl shadow-card p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center gap-5 border-l-4 border-primary-500">
            <img src="/dmaast_logo.png" alt="" className="w-16 h-16 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-medium text-primary-600">{t('help.project.badge')}</span>
              <h3 className="text-lg font-semibold text-surface-900 mt-0.5">{t('help.project.title')}</h3>
              <p className="text-sm text-surface-600 mt-1 max-w-3xl">{t('help.project.desc')}</p>
            </div>
            <a
              href={PROJECT_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex-shrink-0"
            >
              {t('help.project.visit')}
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only"> {t('help.newTab')}</span>
            </a>
          </section>
        )}

        {activeTab === 'resources' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResources.map(resource => {
              const config = typeConfig[resource.type];
              const Icon = config.icon;

              return (
                <div
                  key={resource.id}
                  className="bg-white rounded-xl shadow-card p-5 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${config.bg}`}>
                      <Icon className={`w-6 h-6 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs font-medium ${config.color}`}>{t(`help.type.${resource.type}`)}</span>
                      <h3 className="font-semibold text-surface-900 mt-1">{t(`help.res.${resource.id}.title`)}</h3>
                      <p className="text-sm text-surface-600 mt-1">{t(`help.res.${resource.id}.desc`)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-surface-100">
                    {resource.type === 'video' ? (
                      <a
                        href={resource.url}
                        className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                      >
                        <Play className="w-4 h-4" />
                        {t('help.watchVideo')}
                      </a>
                    ) : (
                      <a
                        href={resource.url}
                        className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                      >
                        <Download className="w-4 h-4" />
                        {t('help.downloadPdf')}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="bg-white rounded-xl shadow-card divide-y divide-surface-100">
            {filteredFaqs.map(id => (
              <div key={id} className="p-4">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === id ? null : id)}
                  aria-expanded={expandedFaq === id}
                  className="btn-row w-full flex items-center justify-between gap-3 text-left"
                >
                  <span className="font-medium text-surface-900">{t(`help.faq.${id}.q`)}</span>
                  <ChevronRight
                    className={`w-5 h-5 text-surface-400 transition-transform ${
                      expandedFaq === id ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {expandedFaq === id && (
                  <p className="mt-3 text-surface-600 text-sm pl-0">{t(`help.faq.${id}.a`)}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'troubleshooting' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800">{t('help.ts.introTitle')}</p>
                <p className="text-sm text-amber-700 mt-1">
                  {t('help.ts.introBody')}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-card divide-y divide-surface-100">
              {filteredTroubleshooting.map(entry => {
                const EntryIcon = entry.icon;
                const contact = supportContacts.find((c) => c.id === entry.contactId)!;
                return (
                  <div key={entry.id} className="p-4">
                    <button
                      onClick={() =>
                        setExpandedTroubleshooting(
                          expandedTroubleshooting === entry.id ? null : entry.id
                        )
                      }
                      aria-expanded={expandedTroubleshooting === entry.id}
                      className="btn-row w-full flex items-center justify-between text-left gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-red-50 shrink-0">
                          <EntryIcon className="w-4 h-4 text-red-600" />
                        </div>
                        <span className="font-medium text-surface-900 text-sm">{t(`help.ts.${entry.id}.error`)}</span>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-surface-400 transition-transform shrink-0 ${
                          expandedTroubleshooting === entry.id ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                    {expandedTroubleshooting === entry.id && (
                      <div className="mt-4 ml-11 space-y-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-surface-500 mb-1">
                            {t('help.ts.cause')}
                          </p>
                          <p className="text-sm text-surface-700">{t(`help.ts.${entry.id}.cause`)}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-surface-500 mb-2">
                            {t('help.ts.steps')}
                          </p>
                          <ol className="space-y-1.5">
                            {entry.steps.map((step, idx) => (
                              <li key={step} className="flex items-start gap-2 text-sm text-surface-700">
                                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                {t(step)}
                              </li>
                            ))}
                          </ol>
                        </div>
                        <div className="bg-surface-50 rounded-lg p-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-surface-500 mb-1">
                            {t('help.ts.contact')}
                          </p>
                          <p className="text-sm text-primary-600 font-medium">{contact.name} ({contact.company}) - {contact.email}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-surface-900 mb-1">{t('help.contact.title')}</h3>
              <p className="text-sm text-surface-500 mb-4">
                {t('help.contact.body', { role: t(`role.${role}`) })}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredContacts.map(contact => (
                  <div
                    key={contact.id}
                    className="bg-white rounded-xl shadow-card p-5 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`p-2.5 rounded-lg shrink-0 ${contact.company === 'JPB' ? 'bg-primary-50' : 'bg-teal-50'}`}>
                        <User className={`w-5 h-5 ${contact.company === 'JPB' ? 'text-primary-600' : 'text-teal-600'}`} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-surface-900">{contact.name}</h4>
                        <p className="text-sm text-surface-500">{t(`help.contact.${contact.id}.role`)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4 text-surface-400 shrink-0" />
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${contact.company === 'JPB' ? 'bg-primary-50 text-primary-700' : 'bg-teal-50 text-teal-700'}`}>
                        {contact.company}
                      </span>
                    </div>

                    <p className="text-xs text-surface-500 mb-3">{t(`help.contact.${contact.id}.area`)}</p>

                    <div className="border-t border-surface-100 pt-3 space-y-1.5">
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                      >
                        <Mail className="w-4 h-4 shrink-0" />
                        <span className="truncate">{contact.email}</span>
                      </a>
                      <a
                        href={`tel:${contact.phone}`}
                        className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        {contact.phone}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="max-w-2xl">
              <div className="bg-white rounded-xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-surface-900 mb-4">{t('help.message.title')}</h3>
                <p className="text-surface-600 mb-6">
                  {t('help.message.body')}
                </p>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="help-subject" className="block text-sm font-medium text-surface-700 mb-1">
                      {t('help.message.subject')}
                    </label>
                    <input
                      id="help-subject"
                      type="text"
                      className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder={t('help.message.subjectPlaceholder')}
                    />
                  </div>

                  <div>
                    <label htmlFor="help-message" className="block text-sm font-medium text-surface-700 mb-1">
                      {t('help.message.message')}
                    </label>
                    <textarea
                      id="help-message"
                      rows={4}
                      className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                      placeholder={t('help.message.messagePlaceholder')}
                    />
                  </div>

                  <button className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
                    <Mail className="w-4 h-4" />
                    {t('help.message.send')}
                  </button>
                </div>
              </div>
            </div>

            <div className="max-w-2xl">
              <div className="bg-primary-50 border border-primary-200 rounded-xl p-5 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-primary-800 mb-1">{t('help.context.title')}</p>
                  <p className="text-sm text-primary-700 mb-3">
                    {contextBefore}
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-100 text-primary-600 text-xs font-bold align-middle mx-0.5">?</span>
                    {contextAfter}
                  </p>
                  <p className="text-xs font-medium text-primary-600 mb-2">{t('help.context.sections')}</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {helpIconSections.map(section => (
                      <li key={section} className="flex items-center gap-2 text-sm text-primary-700">
                        <HelpCircle className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                        {t(section)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
