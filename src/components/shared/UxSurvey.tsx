import { useId, useMemo, useState } from 'react';
import { Check, RotateCcw, CalendarClock } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useRole, type UserRole } from '../../contexts/RoleContext';
import { tMock } from '../../i18n/mockText';
import { MockDataBadge } from './MockDataBadge';
import {
  LIKERT_LABELS,
  SO13_UPLIFT,
  SURVEY_INSTRUMENTS,
  SURVEY_MOCK_PROVENANCE,
  SurveyInstrumentId,
  computeSusScore,
  susTargetScore,
} from '../../data/mock/surveyMock';

/**
 * User Experience Survey — SO1.3 değerlendirme aracı.
 *
 * Işıl kararı (2026-09-23): geri çekilen HITL doğrulama görev listesinin yerine
 * bu kart gelir. MS8 §2.6 ve SO1.3 KPI'sı SUS/PSSUQ/CSAT/UEQ'yu birlikte anıyor;
 * burada SUS ve CSAT arayüz içinden uygulanabilir, PSSUQ ve UEQ protokolde
 * beyan edilir ve T5.2'ye işaretlidir.
 *
 * Cevaplar oturum durumunda kalır — hiçbir yere gönderilmez.
 */

interface ResponseLogEntry {
  id: number;
  instrument: SurveyInstrumentId;
  score: number | null;
  role: UserRole;
  at: Date;
}

/** SUS puani 0-100 arasindadir (computeSusScore) */
const SUS_MAX = 100;

/*
 * Bes secenek: dar yerde alt alta (etiket radyonun yaninda), yer varsa bes sutun
 * (etiket radyonun altinda). Olcu ekran degil, anketin kendi genisligidir (grid-box,
 * src/index.css); rem oldugu icin buyuk yazi ayarinda sutunlara daha gec gecilir.
 * Sinif adlari tam yazilir: Tailwind parcalardan kurulan adi goremez.
 */
const OPTION_GRID = 'grid grid-cols-1 gap-1.5 [@container(min-width:34rem)]:grid-cols-5';
const OPTION_BOX =
  'flex items-center gap-2 min-w-0 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer transition-colors [@container(min-width:34rem)]:flex-col [@container(min-width:34rem)]:gap-1 [@container(min-width:34rem)]:px-1.5 [@container(min-width:34rem)]:py-2 [@container(min-width:34rem)]:text-center';

export default function UxSurvey() {
  const tr = useLanguage();
  const { t, formatNumber, formatPercent, formatTime } = tr;
  const { role } = useRole();
  // Ayni sayfada iki kopya olsa da radyo gruplari ve etiketler karismasin
  const uid = useId();

  const [activeId, setActiveId] = useState<SurveyInstrumentId>('sus');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [log, setLog] = useState<ResponseLogEntry[]>([]);
  const [submitted, setSubmitted] = useState<number | null>(null);

  const active = useMemo(
    () => SURVEY_INSTRUMENTS.find((i) => i.id === activeId) ?? SURVEY_INSTRUMENTS[0],
    [activeId],
  );

  const answered = active.items.filter((i) => typeof answers[i.id] === 'number').length;
  const complete = active.items.length > 0 && answered === active.items.length;

  const score = useMemo(() => {
    if (!complete) return null;
    if (active.id === 'sus') return computeSusScore(active.items, answers);
    if (active.id === 'csat') {
      const v = answers[active.items[0].id];
      return typeof v === 'number' ? v : null;
    }
    return null;
  }, [active, answers, complete]);

  const target = active.benchmark !== null ? susTargetScore(active.benchmark) : null;
  const meetsTarget = score !== null && target !== null && score >= target;
  const uplift = formatPercent(Math.round((SO13_UPLIFT - 1) * 100));

  const pick = (itemId: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [itemId]: value }));
    setSubmitted(null);
  };

  const submit = () => {
    if (!complete) return;
    const entry: ResponseLogEntry = {
      id: Date.now(),
      instrument: active.id,
      score,
      role,
      at: new Date(),
    };
    setLog((prev) => [entry, ...prev].slice(0, 5));
    setSubmitted(entry.id);
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(null);
  };

  const switchTo = (id: SurveyInstrumentId) => {
    // Acik sekmeye yeniden basmak verilen cevaplari silmesin
    if (id === activeId) return;
    setActiveId(id);
    setAnswers({});
    setSubmitted(null);
  };

  const shortNameOf = (id: SurveyInstrumentId) =>
    SURVEY_INSTRUMENTS.find((i) => i.id === id)?.shortName ?? id.toUpperCase();

  const panelId = `${uid}-panel`;

  return (
    <section aria-label={t('survey.title')} className="min-w-0">
      <div className="flex items-center justify-end mb-3">
        <MockDataBadge />
      </div>

      <p className="text-xs text-surface-600 mb-3">
        {t('survey.intro')}
      </p>

      {/* Araç seçimi */}
      <div
        role="tablist"
        aria-label={t('survey.instruments')}
        className="flex flex-wrap gap-1.5 mb-4"
      >
        {SURVEY_INSTRUMENTS.map((inst) => {
          const isActive = inst.id === activeId;
          return (
            <button
              key={inst.id}
              id={`${uid}-tab-${inst.id}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={panelId}
              onClick={() => switchTo(inst.id)}
              title={tMock(tr, inst.name)}
              className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white border-primary-600 font-semibold'
                  : 'bg-white text-surface-700 border-surface-200 hover:bg-surface-50'
              }`}
            >
              {inst.shortName}
              {!inst.implemented && (
                <>
                  <CalendarClock className="w-3 h-3" aria-hidden="true" />
                  <span className="sr-only">({t('common.planned')})</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`${uid}-tab-${active.id}`} className="grid-box">
        {active.implemented ? (
          <>
            <div role="group" aria-labelledby={`${uid}-name`}>
              <h4 id={`${uid}-name`} className="mb-3 text-sm font-semibold text-surface-900">
                {tMock(tr, active.name)}
              </h4>
              <ol className="space-y-4">
                {active.items.map((item, idx) => {
                  const questionId = `${uid}-${item.id}`;
                  return (
                    <li key={item.id}>
                      <p id={questionId} className="text-sm text-surface-800 mb-2">
                        <span className="text-surface-500 mr-1 tabular-nums">{idx + 1}.</span>
                        {tMock(tr, item.text)}
                      </p>
                      <div role="radiogroup" aria-labelledby={questionId} className={OPTION_GRID}>
                        {LIKERT_LABELS.map((label, i) => {
                          const value = i + 1;
                          const chosen = answers[item.id] === value;
                          return (
                            <label
                              key={value}
                              className={`${OPTION_BOX} ${
                                chosen
                                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                                  : 'border-surface-200 text-surface-700 hover:bg-surface-50'
                              }`}
                            >
                              {/* Secim yalniz renkle degil, dolu radyo ile de gorunur */}
                              <input
                                type="radio"
                                name={questionId}
                                value={value}
                                checked={chosen}
                                onChange={() => pick(item.id, value)}
                                className="w-4 h-4 flex-shrink-0 accent-primary-500 dark:accent-primary-300"
                              />
                              <span className="min-w-0">
                                <span className="font-semibold tabular-nums">{value}</span>{' '}
                                {tMock(tr, label)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-surface-200">
              <span className="text-xs text-surface-600" aria-live="polite">
                {t('survey.progress', { answered, total: active.items.length })}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={reset}
                  className="text-xs px-3 py-1.5 rounded-lg border border-surface-200 text-surface-600 hover:bg-surface-50 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  {t('common.reset')}
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={!complete}
                  className="text-xs px-3 py-1.5 rounded-lg bg-primary-600 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary-700 inline-flex items-center gap-1"
                >
                  <Check className="w-3 h-3" aria-hidden="true" />
                  {t('survey.submit')}
                </button>
              </div>
            </div>

            {submitted !== null && score !== null && (
              <div
                role="status"
                className={`mt-3 rounded-lg border px-3 py-2.5 ${
                  target === null
                    ? 'bg-surface-50 border-surface-200'
                    : meetsTarget
                      ? 'bg-green-50 border-green-200'
                      : 'bg-amber-50 border-amber-200'
                }`}
              >
                <p className="text-sm font-semibold text-surface-900">
                  {active.id === 'sus'
                    ? t('survey.scoreLineMax', { name: active.shortName, score, max: SUS_MAX })
                    : t('survey.scoreLine', { name: active.shortName, score })}
                </p>
                {active.benchmark !== null && target !== null && (
                  <p className="text-xs text-surface-700 mt-0.5">
                    {t(meetsTarget ? 'survey.benchmarkMet' : 'survey.benchmarkNotMet', {
                      benchmark: active.benchmark,
                      uplift,
                      target,
                    })}
                  </p>
                )}
                <p className="text-xs text-surface-600 mt-1">
                  {t('survey.notCollected')}
                </p>
              </div>
            )}

            {log.length > 0 && (
              <div className="mt-3">
                <h4 className="text-xs font-semibold text-surface-700 mb-1.5">
                  {t('survey.log')}
                </h4>
                <ul className="space-y-1">
                  {log.map((e) => (
                    <li key={e.id} className="text-xs text-surface-600 flex flex-wrap justify-between gap-x-2">
                      <span className="min-w-0">
                        {shortNameOf(e.instrument)} · {t(`role.${e.role}`)}
                      </span>
                      <span className="tabular-nums">
                        {e.score !== null ? formatNumber(e.score) : '—'} · {formatTime(e.at)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-lg border border-surface-200 bg-surface-50 px-3 py-3">
            <p className="text-sm font-medium text-surface-800 flex flex-wrap items-center gap-x-2 gap-y-1">
              <CalendarClock className="w-4 h-4 text-surface-500" aria-hidden="true" />
              <span className="min-w-0">{tMock(tr, active.name)}</span>
              <span className="text-xs font-normal px-2 py-0.5 rounded-full border border-surface-300 text-surface-600">
                {t('common.planned')}
              </span>
            </p>
            {active.plannedNote && (
              <p className="text-xs text-surface-600 mt-1.5">{tMock(tr, active.plannedNote)}</p>
            )}
            <p className="text-xs text-surface-600 mt-1.5">{tMock(tr, active.benchmarkNote)}</p>
          </div>
        )}
      </div>

      <p className="text-xs text-surface-500 mt-4 pt-3 border-t border-surface-200">
        {tMock(tr, SURVEY_MOCK_PROVENANCE.note)}
      </p>
    </section>
  );
}
