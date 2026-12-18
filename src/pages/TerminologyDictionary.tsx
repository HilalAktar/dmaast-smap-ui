import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Plus,
  X,
  Save,
  Tag,
  Calendar,
  Layers,
  ArrowUpDown,
  Filter,
  Edit3,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';
import Header from '../components/layout/Header';
import HelpPopover from '../components/shared/HelpPopover';
import Tooltip from '../components/shared/Tooltip';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useCompany } from '../contexts/CompanyContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useRole } from '../contexts/RoleContext';
import { getCompanyTerms, type GlossaryTerm, type ReviewStatus, type TermCategory } from '../data/glossary';
import { tModule } from '../i18n/dataLabels';
import { getTranslator } from '../i18n/translate';
import type { Language } from '../i18n/languages';

/**
 * Ekrandaki terim. Hazir terimlerin adi ve tanimi secili dilden cozulur; kullanicinin
 * ekledigi ya da duzenledigi terim yazildigi gibi kalir.
 */
interface Term {
  id: string;
  name: string;
  definition: string;
  category: TermCategory;
  relatedModule: string;
  lastUpdated: string;
  reviewStatus: ReviewStatus;
  lastReviewedBy?: string;
  source?: string;
  related: string[];
  /** Ingilizce adi farkliysa: ortaklar ayni terimde bulusabilsin (HCD-107) */
  englishName?: string;
}

type TermForm = Pick<Term, 'name' | 'definition' | 'category' | 'relatedModule'>;

type StoredTerm = Omit<Term, 'name' | 'definition' | 'englishName'> &
  Partial<Pick<GlossaryTerm, 'nameKey' | 'defKey'>> & { name?: string; definition?: string };

/** Menu icin konan yumusak tireler aramayi ve siralamayi bozar */
const plain = (text: string) => text.replace(/\u00AD/g, '');

const reviewStatusConfig: Record<ReviewStatus, { text: string; icon: React.ElementType }> = {
  'approved': { text: 'text-green-700', icon: CheckCircle },
  'pending-review': { text: 'text-amber-700', icon: Clock },
  'draft': { text: 'text-surface-600', icon: Edit3 },
};

const reviewStatuses = Object.keys(reviewStatusConfig) as ReviewStatus[];

const categories: TermCategory[] = ['General', 'Technical', 'Business', 'Module-specific'];

const categoryStyles: Record<TermCategory, { bg: string; text: string; border: string }> = {
  General: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Technical: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  Business: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  'Module-specific': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
};

/** Dilin alfabesi; kaydirma dizini ve harf gruplari bunu kullanir. */
const ALPHABETS: Partial<Record<Language, string>> = {
  tr: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
  da: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ',
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
};
const DEFAULT_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Cince terimler pinyin bas harfine gore dizilir: her harf icin sirada ilk gelen karakter
const PINYIN_LETTERS = 'ABCDEFGHJKLMNOPQRSTWXYZ';
const PINYIN_FIRST = '阿八嚓哒妸发旮哈讥咔垃痳拏噢妑七呥扨它穵夕丫帀';

function indexLetter(name: string, language: Language, locale: string): string {
  const first = name.trim()[0] ?? '#';
  if (language === 'zh' && /\p{Script=Han}/u.test(first)) {
    let letter = 'A';
    for (let i = 0; i < PINYIN_FIRST.length; i++) {
      if (first.localeCompare(PINYIN_FIRST[i], 'zh-CN') >= 0) letter = PINYIN_LETTERS[i];
    }
    return letter;
  }
  const upper = first.toLocaleUpperCase(locale);
  if ((ALPHABETS[language] ?? DEFAULT_ALPHABET).includes(upper)) return upper;
  // Alfabede ayri harf sayilmayan aksanlilar (fr: É -> E) temel harfin altinda toplanir
  return upper.normalize('NFD')[0];
}

export default function TerminologyDictionary() {
  const tr = useLanguage();
  const { t, tData, tCount, language, locale } = tr;
  const { company } = useCompany();
  const { settings: a11y } = useAccessibility();
  const { role } = useRole();
  const [stored, setTerms] = useState<StoredTerm[]>(() => getCompanyTerms(company));
  const terms = useMemo<Term[]>(() => {
    const english = getTranslator('en');
    return stored.map(({ nameKey, defKey, ...term }) => {
      const name = term.name ?? (nameKey ? plain(t(nameKey)) : term.id);
      const englishName = !term.name && nameKey ? plain(english.t(nameKey)) : undefined;
      return {
        ...term,
        name,
        definition: term.definition ?? (defKey ? t(defKey) : ''),
        relatedModule: tModule({ tData }, term.relatedModule),
        englishName: englishName === name ? undefined : englishName,
      };
    });
  }, [stored, t, tData]);
  const termNames = useMemo(() => new Map(terms.map((term) => [term.id, term.name])), [terms]);
  const modules = useMemo(
    () => [...new Set(terms.map((term) => term.relatedModule).filter(Boolean))].sort((a, b) => a.localeCompare(b, locale)),
    [terms, locale],
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TermCategory | 'All'>('All');
  const [selectedReviewStatus, setSelectedReviewStatus] = useState<ReviewStatus | 'All'>('All');
  const [selectedModule, setSelectedModule] = useState('All');
  const [sortAsc, setSortAsc] = useState(true);
  /** "Ayrica bakin" ile gidilen terim: gorunume kaydirilir ve kisa sure vurgulanir */
  const [focusedTerm, setFocusedTerm] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TermForm>({
    name: '', definition: '', category: 'General', relatedModule: '',
  });
  const [newTerm, setNewTerm] = useState<TermForm>({
    name: '',
    definition: '',
    category: 'General',
    relatedModule: '',
  });
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  const scrollBehavior: ScrollBehavior = a11y.reducedMotion ? 'auto' : 'smooth';

  const canManageTerms = role === 'admin' || role === 'superuser';

  const checkDuplicate = (name: string, excludeId?: string): string | null => {
    const lower = (text: string) => text.toLocaleLowerCase(locale);
    const normalized = lower(name.trim());
    if (!normalized) return null;
    const match = terms.find(
      term => term.id !== excludeId && lower(term.name) === normalized
    );
    if (match) return t('gloss.dupExact', { name: match.name });
    const similar = terms.find(
      term => term.id !== excludeId && (
        lower(term.name).includes(normalized) ||
        normalized.includes(lower(term.name))
      )
    );
    if (similar) return t('gloss.dupSimilar', { name: similar.name });
    return null;
  };

  const filteredTerms = useMemo(() => {
    const query = searchQuery.toLocaleLowerCase(locale);
    return terms
      .filter((term) => {
        const matchesSearch =
          term.name.toLocaleLowerCase(locale).includes(query) ||
          (term.englishName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          term.definition.toLocaleLowerCase(locale).includes(query) ||
          term.relatedModule.toLocaleLowerCase(locale).includes(query);
        const matchesCategory =
          selectedCategory === 'All' || term.category === selectedCategory;
        const matchesReview =
          selectedReviewStatus === 'All' || term.reviewStatus === selectedReviewStatus;
        const matchesModule = selectedModule === 'All' || term.relatedModule === selectedModule;
        return matchesSearch && matchesCategory && matchesReview && matchesModule;
      })
      .sort((a, b) =>
        sortAsc
          ? a.name.localeCompare(b.name, locale)
          : b.name.localeCompare(a.name, locale)
      );
  }, [terms, searchQuery, selectedCategory, selectedReviewStatus, selectedModule, sortAsc, locale]);

  const availableLetters = useMemo(
    () => new Set(filteredTerms.map((term) => indexLetter(term.name, language, locale))),
    [filteredTerms, language, locale],
  );

  // Alfabede olmayan harfle baslayan terimler de (tr: WCAG, de: Ø) dizinden acilabilsin
  const indexLetters = useMemo(
    () =>
      [...new Set([...(ALPHABETS[language] ?? DEFAULT_ALPHABET), ...availableLetters])].sort((a, b) =>
        a.localeCompare(b, locale),
      ),
    [availableLetters, language, locale],
  );

  const handleScrollToLetter = (letter: string) => {
    const target = document.getElementById(`term-letter-${letter}`);
    if (target) {
      target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    }
  };

  const handleOpenRelated = (id: string) => {
    // Hedef terim suzgec disinda kalmis olabilir
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedReviewStatus('All');
    setSelectedModule('All');
    setFocusedTerm(id);
  };

  useEffect(() => {
    if (!focusedTerm) return;
    const card = document.getElementById(`term-${focusedTerm}`);
    card?.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
    card?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setFocusedTerm(null), 2500);
    return () => window.clearTimeout(timer);
  }, [focusedTerm, scrollBehavior]);

  const handleAddTerm = () => {
    if (!newTerm.name.trim() || !newTerm.definition.trim()) return;

    const name = newTerm.name.trim().toLocaleLowerCase(locale);
    const exact = terms.find(term => term.name.toLocaleLowerCase(locale) === name);
    if (exact) {
      setDuplicateWarning(t('gloss.cannotAdd', { name: exact.name }));
      return;
    }

    const term: StoredTerm = {
      id: `t-${Date.now()}`,
      name: newTerm.name.trim(),
      definition: newTerm.definition.trim(),
      category: newTerm.category,
      relatedModule: newTerm.relatedModule.trim(),
      lastUpdated: new Date().toISOString().split('T')[0],
      reviewStatus: 'pending-review',
      related: [],
    };

    setTerms((prev) => [...prev, term]);
    setNewTerm({ name: '', definition: '', category: 'General', relatedModule: '' });
    setDuplicateWarning(null);
    setShowAddForm(false);
  };

  const handleStartEdit = (term: Term) => {
    setEditingTermId(term.id);
    setEditForm({
      name: term.name,
      definition: term.definition,
      category: term.category,
      relatedModule: term.relatedModule,
    });
    setDuplicateWarning(null);
  };

  const handleSaveEdit = () => {
    if (!editingTermId || !editForm.name.trim() || !editForm.definition.trim()) return;

    const exact = terms.find(
      term => term.id !== editingTermId &&
        term.name.toLocaleLowerCase(locale) === editForm.name.trim().toLocaleLowerCase(locale)
    );
    if (exact) {
      setDuplicateWarning(t('gloss.cannotRename', { name: exact.name }));
      return;
    }

    setTerms(prev => prev.map(term =>
      term.id === editingTermId
        ? {
            ...term,
            // Duzenlenen metin belgedeki tanim olmaktan cikar
            source: undefined,
            name: editForm.name.trim(),
            definition: editForm.definition.trim(),
            category: editForm.category,
            relatedModule: editForm.relatedModule.trim(),
            lastUpdated: new Date().toISOString().split('T')[0],
            reviewStatus: 'pending-review' as ReviewStatus,
          }
        : term
    ));
    setEditingTermId(null);
    setDuplicateWarning(null);
  };

  const handleApprove = (id: string) => {
    setTerms(prev => prev.map(term =>
      term.id === id ? { ...term, reviewStatus: 'approved' as ReviewStatus, lastReviewedBy: role } : term
    ));
  };

  const groupedTerms = useMemo(() => {
    const groups: Record<string, Term[]> = {};
    filteredTerms.forEach((term) => {
      const letter = indexLetter(term.name, language, locale);
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(term);
    });
    return groups;
  }, [filteredTerms, language, locale]);

  // Gruplar da secili siralama yonunu izler (Z-A secilince harfler de ters dizilir)
  const sortedLetters = Object.keys(groupedTerms).sort((a, b) =>
    sortAsc ? a.localeCompare(b, locale) : b.localeCompare(a, locale),
  );

  return (
    <div className="min-h-screen">
      <Header
        title={t('nav.glossary')}
        subtitle={t('gloss.subtitle')}
      />

      <div className="p-4 lg:p-6 space-y-6">
        <div className="on-primary bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-5 sm:p-6 lg:p-8 text-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 basis-72">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="hidden sm:block w-7 h-7" />
                <h2 className="min-w-0 text-xl sm:text-2xl font-bold">{t('gloss.heroTitle')}</h2>
                <HelpPopover
                  text={t('gloss.help')}
                  linkTo="/help"
                  linkLabel={t('gloss.helpLink')}
                  position="bottom-right"
                />
              </div>
              <p className="text-primary-100 max-w-2xl">
                {t('gloss.heroBody')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-primary-100 text-sm">
              <span className="bg-white/20 rounded-lg px-3 py-1.5 font-medium whitespace-nowrap">
                {t('gloss.statTerms', { n: terms.length })}
              </span>
              <span className="bg-white/20 rounded-lg px-3 py-1.5 font-medium whitespace-nowrap">
                {t('gloss.statCategories', { n: categories.length })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:gap-6">
          {/* Harf dizini: genis ekranda solda dikey, telefon ve tablette ust cubugun altinda
              yana kayan serit. Ikisi de liste kayarken gorunur kalir. */}
          <div className="sticky top-[calc(3.5rem+1px)] z-20 -mx-4 px-4 py-2 bg-surface-100 lg:static lg:mx-0 lg:p-0 lg:w-14 flex-shrink-0">
            <div className="lg:sticky lg:top-6 bg-white rounded-xl shadow-card lg:py-2 overflow-x-auto lg:overflow-x-hidden lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto overscroll-contain">
              <nav aria-label={t('gloss.index')} className="flex lg:block px-1 lg:px-0">
                {indexLetters.map((letter) => {
                  const isAvailable = availableLetters.has(letter);
                  return (
                    <button
                      key={letter}
                      onClick={() => handleScrollToLetter(letter)}
                      disabled={!isAvailable}
                      className={`letter-index flex-shrink-0 w-9 h-10 lg:w-full lg:h-auto lg:py-0.5 [@media(pointer:coarse)]:lg:py-1 text-sm lg:text-xs font-medium transition-colors ${
                        isAvailable
                          ? 'text-primary-600 hover:bg-primary-50 hover:text-primary-700'
                          : 'hidden lg:inline-block text-surface-300 cursor-default'
                      }`}
                      aria-label={t('gloss.jumpTo', { letter })}
                    >
                      {letter}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="bg-white rounded-xl shadow-card p-4">
              {/* Suzgecler aramanin yanina sigmazsa (buyuk yazi, Terim Ekle dugmesi) alt satira iner */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 basis-72 min-w-0">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input
                    type="text"
                    placeholder={t('gloss.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    aria-label={t('gloss.searchLabel')}
                  />
                </div>

                <div className="w-full sm:w-auto flex items-center gap-2 flex-wrap">
                  <Filter className="w-4 h-4 text-surface-400 hidden sm:block" />
                  <select
                    value={selectedCategory}
                    onChange={(e) =>
                      setSelectedCategory(e.target.value as TermCategory | 'All')
                    }
                    className="flex-1 sm:flex-none min-w-[8.5rem] sm:min-w-0 text-sm border border-surface-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    aria-label={t('gloss.filterCategory')}
                  >
                    <option value="All">{t('gloss.allCategories')}</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {t(`gloss.cat.${cat}`)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedModule}
                    onChange={(e) => setSelectedModule(e.target.value)}
                    className="flex-1 sm:flex-none min-w-[8.5rem] sm:min-w-0 text-sm border border-surface-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    aria-label={t('gloss.filterModule')}
                  >
                    <option value="All">{t('gloss.allModules')}</option>
                    {modules.map((module) => (
                      <option key={module} value={module}>{module}</option>
                    ))}
                  </select>

                  <select
                    value={selectedReviewStatus}
                    onChange={(e) =>
                      setSelectedReviewStatus(e.target.value as ReviewStatus | 'All')
                    }
                    className="flex-1 sm:flex-none min-w-[8.5rem] sm:min-w-0 text-sm border border-surface-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    aria-label={t('gloss.filterStatus')}
                  >
                    <option value="All">{t('gloss.allStatuses')}</option>
                    {reviewStatuses.map((status) => (
                      <option key={status} value={status}>{t(`gloss.status.${status}`)}</option>
                    ))}
                  </select>

                  <Tooltip content={t(sortAsc ? 'gloss.sortDesc' : 'gloss.sortAsc')}>
                    <button
                      onClick={() => setSortAsc(!sortAsc)}
                      className="flex items-center gap-1.5 px-3 py-2.5 text-sm border border-surface-200 rounded-lg hover:bg-surface-50 transition-colors text-surface-600"
                      aria-label={t(sortAsc ? 'gloss.sortDesc' : 'gloss.sortAsc')}
                    >
                      <ArrowUpDown className="w-4 h-4" />
                      <span>{t(sortAsc ? 'gloss.az' : 'gloss.za')}</span>
                    </button>
                  </Tooltip>

                  {canManageTerms && (
                    <button
                      onClick={() => { setShowAddForm(!showAddForm); setDuplicateWarning(null); }}
                      className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        showAddForm
                          ? 'bg-surface-200 text-surface-700'
                          : 'bg-primary-500 text-white hover:bg-primary-600'
                      }`}
                    >
                      {showAddForm ? (
                        <>
                          <X className="w-4 h-4" />
                          {t('common.cancel')}
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          {t('gloss.add')}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {showAddForm && canManageTerms && (
              <div className="bg-white rounded-xl shadow-card p-5 border-l-4 border-primary-500">
                <h3 className="text-lg font-semibold text-surface-900 mb-4">
                  {t('gloss.addTitle')}
                </h3>
                {duplicateWarning && (
                  <div className="flex items-center gap-2 p-3 mb-4 rounded-lg border border-amber-200 bg-amber-50">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span className="text-sm text-amber-800">{duplicateWarning}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-surface-700 mb-1">
                      {t('gloss.name')}
                    </label>
                    <input
                      type="text"
                      value={newTerm.name}
                      onChange={(e) => {
                        setNewTerm((prev) => ({ ...prev, name: e.target.value }));
                        setDuplicateWarning(checkDuplicate(e.target.value));
                      }}
                      className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder={t('gloss.namePlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-surface-700 mb-1">
                      {t('gloss.category')}
                    </label>
                    <select
                      value={newTerm.category}
                      onChange={(e) =>
                        setNewTerm((prev) => ({
                          ...prev,
                          category: e.target.value as TermCategory,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {t(`gloss.cat.${cat}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-surface-700 mb-1">
                      {t('gloss.definition')}
                    </label>
                    <textarea
                      rows={3}
                      value={newTerm.definition}
                      onChange={(e) =>
                        setNewTerm((prev) => ({ ...prev, definition: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                      placeholder={t('gloss.definitionPlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-surface-700 mb-1">
                      {t('gloss.module')}
                    </label>
                    <input
                      type="text"
                      value={newTerm.relatedModule}
                      onChange={(e) =>
                        setNewTerm((prev) => ({
                          ...prev,
                          relatedModule: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder={t('gloss.modulePlaceholder')}
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      onClick={() => {
                        setNewTerm({ name: '', definition: '', category: 'General', relatedModule: '' });
                        setDuplicateWarning(null);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('gloss.clearForm')}
                    </button>
                    <button
                      onClick={handleAddTerm}
                      disabled={!newTerm.name.trim() || !newTerm.definition.trim()}
                      className="flex items-center gap-2 px-5 py-2 text-sm font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="w-4 h-4" />
                      {t('gloss.saveTerm')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div>
              {filteredTerms.length === 0 ? (
                <div className="bg-white rounded-xl shadow-card p-12 text-center">
                  <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-surface-400" />
                  </div>
                  <h3 className="text-lg font-medium text-surface-900">
                    {t('gloss.empty')}
                  </h3>
                  <p className="text-sm text-surface-500 mt-1">
                    {t('gloss.emptyHint')}
                  </p>
                </div>
              ) : (
                sortedLetters.map((letter) => (
                  <div key={letter} id={`term-letter-${letter}`} className="mb-6 scroll-mt-16 lg:scroll-mt-4">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary-500 text-white font-bold text-lg">
                        {letter}
                      </span>
                      <div className="flex-1 h-px bg-surface-200" />
                      <span className="text-xs text-surface-400 font-medium">
                        {tCount('gloss.termCount', groupedTerms[letter].length)}
                      </span>
                    </div>

                    <div className="card-grid-auto">
                      {groupedTerms[letter].map((term) => {
                        const style = categoryStyles[term.category];
                        const rStatus = reviewStatusConfig[term.reviewStatus];
                        const StatusIcon = rStatus.icon;
                        const isEditing = editingTermId === term.id;

                        if (isEditing) {
                          return (
                            <div
                              key={term.id}
                              className="bg-white rounded-xl shadow-card p-5 border-2 border-primary-300"
                            >
                              <h4 className="text-sm font-semibold text-surface-900 mb-3">{t('gloss.edit')}</h4>
                              {duplicateWarning && (
                                <div className="flex items-center gap-2 p-2 mb-3 rounded-lg border border-amber-200 bg-amber-50">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                                  <span className="text-xs text-amber-800">{duplicateWarning}</span>
                                </div>
                              )}
                              <div className="space-y-3">
                                <input
                                  type="text"
                                  value={editForm.name}
                                  onChange={(e) => {
                                    setEditForm(prev => ({ ...prev, name: e.target.value }));
                                    setDuplicateWarning(checkDuplicate(e.target.value, term.id));
                                  }}
                                  className="w-full px-2.5 py-1.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                  placeholder={t('gloss.name')}
                                  aria-label={t('gloss.name')}
                                />
                                <textarea
                                  rows={3}
                                  value={editForm.definition}
                                  onChange={(e) => setEditForm(prev => ({ ...prev, definition: e.target.value }))}
                                  className="w-full px-2.5 py-1.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                                  placeholder={t('gloss.definition')}
                                  aria-label={t('gloss.definition')}
                                />
                                <select
                                  value={editForm.category}
                                  onChange={(e) => setEditForm(prev => ({ ...prev, category: e.target.value as TermCategory }))}
                                  className="w-full px-2.5 py-1.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                  {categories.map(cat => <option key={cat} value={cat}>{t(`gloss.cat.${cat}`)}</option>)}
                                </select>
                                <input
                                  type="text"
                                  value={editForm.relatedModule}
                                  onChange={(e) => setEditForm(prev => ({ ...prev, relatedModule: e.target.value }))}
                                  className="w-full px-2.5 py-1.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                  placeholder={t('gloss.module')}
                                  aria-label={t('gloss.module')}
                                />
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    onClick={handleSaveEdit}
                                    disabled={!editForm.name.trim() || !editForm.definition.trim()}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50"
                                  >
                                    <Save className="w-3.5 h-3.5" />
                                    {t('common.save')}
                                  </button>
                                  <button
                                    onClick={() => { setEditingTermId(null); setDuplicateWarning(null); }}
                                    className="px-3 py-1.5 text-xs font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
                                  >
                                    {t('common.cancel')}
                                  </button>
                                </div>
                                <p className="text-xs text-surface-400">
                                  {t('gloss.editNote')}
                                </p>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={term.id}
                            id={`term-${term.id}`}
                            tabIndex={-1}
                            className={`bg-white rounded-xl shadow-card p-5 hover:shadow-lg transition-shadow border flex flex-col focus:outline-none ${
                              focusedTerm === term.id ? 'border-primary-500 ring-2 ring-primary-500' : 'border-surface-100'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1 mb-2">
                              <div className="min-w-0 flex-1 basis-36">
                                <h4 className="text-base font-semibold text-surface-900 leading-snug">
                                  {term.name}
                                </h4>
                                {term.englishName && (
                                  <p className="text-xs text-surface-500 mt-0.5">
                                    {t('gloss.english', { name: term.englishName })}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                {canManageTerms && (
                                  <Tooltip content={t('gloss.edit')}>
                                    <button
                                      onClick={() => handleStartEdit(term)}
                                      className="btn-inline p-1 text-surface-400 hover:text-primary-600 rounded transition-colors"
                                      aria-label={`${t('gloss.edit')}: ${term.name}`}
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  </Tooltip>
                                )}
                                <span
                                  className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${style.bg} ${style.text} ${style.border}`}
                                >
                                  {t(`gloss.cat.${term.category}`)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 mb-3">
                              <StatusIcon className={`w-3.5 h-3.5 ${rStatus.text}`} />
                              <span className={`text-xs font-medium ${rStatus.text}`}>{t(`gloss.status.${term.reviewStatus}`)}</span>
                              {canManageTerms && term.reviewStatus === 'pending-review' && (
                                <button
                                  onClick={() => handleApprove(term.id)}
                                  className="ml-auto text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full hover:bg-green-100 transition-colors"
                                >
                                  {t('gloss.approve')}
                                </button>
                              )}
                            </div>

                            <p className="text-sm text-surface-600 leading-relaxed mb-4">
                              {term.definition}
                            </p>

                            {term.related.some((id) => termNames.has(id)) && (
                              <div className="link-list flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-4 text-xs">
                                <span className="text-surface-500">{t('gloss.related')}</span>
                                {term.related.filter((id) => termNames.has(id)).map((id) => (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => handleOpenRelated(id)}
                                    className="btn-inline text-left font-medium text-primary-600 hover:text-primary-700 hover:underline"
                                  >
                                    {termNames.get(id)}
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mt-auto pt-3 border-t border-surface-100">
                              <div className="flex items-center gap-1.5 text-xs text-surface-500">
                                <Layers className="w-3.5 h-3.5" />
                                <span>{term.relatedModule}</span>
                              </div>
                              {term.source && (
                                <span className="text-xs text-surface-500">{t('common.sourceOf', { source: term.source })}</span>
                              )}
                              <div className="flex items-center gap-1.5 text-xs text-surface-400">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{term.lastUpdated}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {filteredTerms.length > 0 && (
              <div className="bg-white rounded-xl shadow-card p-4 flex items-center justify-between text-sm text-surface-500">
                <span>
                  {t('gloss.showing', { shown: filteredTerms.length, total: terms.length })}
                </span>
                <div className="flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  <span>
                    {selectedCategory === 'All'
                      ? t('gloss.allCategories')
                      : t(`gloss.cat.${selectedCategory}`)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
