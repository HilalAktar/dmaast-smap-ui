import { defineMessages } from './define';

/** Uretim simulasyonu sekmesi (yalniz mock veri surumu). */
export const mockMfgSimMessages = defineMessages({
  'mfgsim.subtitle': ['Mock what-if simulation of the production line', 'Mock-Was-wäre-wenn-Simulation der Produktionslinie', 'Simulación mock de hipótesis («what-if») de la línea de producción', 'Simulation mock de scénarios (« what-if ») de la ligne de production', '产线的 Mock 假设分析仿真', 'Üretim hattının mock "ya şöyle olsa" (what-if) simülasyonu', 'Mock hvad-nu-hvis-simulering af produktionslinjen'],
  'mfgsim.product': ['Product', 'Produkt', 'Producto', 'Produit', '产品', 'Ürün', 'Produkt'],
  'mfgsim.horizon': ['Horizon', 'Horizont', 'Horizonte', 'Horizon', '时间跨度', 'Ufuk', 'Horisont'],
  'mfgsim.role': ['Role', 'Rolle', 'Rol', 'Rôle', '角色', 'Rol', 'Rolle'],

  // 1 — Senaryo secimi
  'mfgsim.scenarioSelect': ['Scenario Selection', 'Szenarioauswahl', 'Selección de escenario', 'Choix du scénario', '场景选择', 'Senaryo Seçimi', 'Valg af scenarie'],
  'mfgsim.scenarioHint': ['Pick a preset, then fine-tune the parameters below. Presets follow the DMaaST scenario catalog (baseline / stress / improvement).', 'Wählen Sie eine Vorgabe und passen Sie dann die Parameter unten an. Die Vorgaben folgen dem DMaaST-Szenariokatalog (Basislinie / Stress / Verbesserung).', 'Elija un escenario predefinido y ajuste después los parámetros de abajo. Los escenarios predefinidos siguen el catálogo de escenarios de DMaaST (línea base / estrés / mejora).', 'Choisissez un préréglage, puis ajustez les paramètres ci-dessous. Les préréglages suivent le catalogue de scénarios DMaaST (référence / stress / amélioration).', '选择一个预设，然后微调下方的参数。预设遵循 DMaaST 场景目录（基线 / 压力 / 改进）。', 'Bir hazır senaryo seçin, ardından aşağıdaki parametrelerde ince ayar yapın. Hazır senaryolar DMaaST senaryo kataloğunu izler (temel durum / stres / iyileştirme).', 'Vælg en forudindstilling, og finjustér derefter parametrene nedenfor. Forudindstillingerne følger DMaaST-scenariekataloget (basislinje / stress / forbedring).'],
  'mfgsim.scenarioPresetsAria': ['Scenario presets', 'Szenariovorgaben', 'Escenarios predefinidos', 'Préréglages de scénario', '场景预设', 'Hazır senaryolar', 'Forudindstillede scenarier'],

  // 2 — Parametreler ve calistirma
  'mfgsim.parameters': ['Simulation Parameters', 'Simulationsparameter', 'Parámetros de simulación', 'Paramètres de simulation', '仿真参数', 'Simülasyon Parametreleri', 'Simuleringsparametre'],
  'mfgsim.paramsHint': ['What-if shock knobs (% deviation from baseline), mapped to the run configuration.', 'Schockregler für Was-wäre-wenn-Analysen (Abweichung von der Basislinie in %); die Werte werden in die Laufkonfiguration übernommen.', 'Controles de choque para el análisis de hipótesis (% de desviación respecto a la línea base), que se trasladan a la configuración de la ejecución.', "Réglages de choc pour l'analyse de scénarios (écart en % par rapport à la référence), repris dans la configuration de l'exécution.", '假设分析的冲击调节项（相对基线的百分比偏差），会映射到运行配置。', '"Ya şöyle olsa" şok ayarları (temel durumdan % sapma); çalıştırma yapılandırmasına aktarılır.', 'Chokindstillinger til hvad-nu-hvis-analyser (afvigelse fra basislinjen i %); værdierne overføres til kørselskonfigurationen.'],
  'mfgsim.seed': ['Seed', 'Startwert', 'Semilla', 'Graine', '种子', 'Tohum', 'Startværdi'],
  'mfgsim.seedAria': ['Random seed', 'Startwert des Zufallsgenerators', 'Semilla aleatoria', 'Graine aléatoire', '随机种子', 'Rastgele sayı tohumu', 'Startværdi for tilfældighedsgeneratoren'],
  'mfgsim.noRunPermission': ['Your role can view results but cannot run simulations.', 'Ihre Rolle kann Ergebnisse ansehen, aber keine Simulationen starten.', 'Su rol puede ver los resultados, pero no ejecutar simulaciones.', 'Votre rôle permet de consulter les résultats, mais pas de lancer des simulations.', '您的角色可以查看结果，但不能运行仿真。', 'Rolünüz sonuçları görüntüleyebilir ancak simülasyon çalıştıramaz.', 'Din rolle kan se resultater, men ikke køre simuleringer.'],
  'mfgsim.run': ['Run Simulation', 'Simulation starten', 'Ejecutar simulación', 'Lancer la simulation', '运行仿真', 'Simülasyonu Çalıştır', 'Kør simulering'],
  'mfgsim.running': ['Running…', 'Läuft…', 'Ejecutando…', 'Exécution…', '运行中…', 'Çalışıyor…', 'Kører…'],
  'mfgsim.statusRunning': ['Status: running (mock)', 'Status: läuft (Mock)', 'Estado: en ejecución (mock)', 'Statut : en cours (mock)', '状态：运行中（Mock）', 'Durum: çalışıyor (mock)', 'Status: kører (mock)'],
  'mfgsim.statusCompleted': ['Status: completed · {scenario} · seed {seed}', 'Status: abgeschlossen · {scenario} · Startwert {seed}', 'Estado: completada · {scenario} · semilla {seed}', 'Statut : terminée · {scenario} · graine {seed}', '状态：已完成 · {scenario} · 种子 {seed}', 'Durum: tamamlandı · {scenario} · tohum {seed}', 'Status: fuldført · {scenario} · startværdi {seed}'],
  'mfgsim.statusStale': ['Parameters changed — run to refresh the results below.', 'Parameter geändert — starten Sie die Simulation, um die Ergebnisse unten zu aktualisieren.', 'Parámetros modificados — ejecute la simulación para actualizar los resultados de abajo.', 'Paramètres modifiés — lancez la simulation pour actualiser les résultats ci-dessous.', '参数已更改——请运行仿真以刷新下方结果。', 'Parametreler değişti — aşağıdaki sonuçları yenilemek için simülasyonu çalıştırın.', 'Parametrene er ændret — kør simuleringen for at opdatere resultaterne nedenfor.'],

  // 3 — Sonuclar
  'mfgsim.resultsFor': ['Results · {scenario}', 'Ergebnisse · {scenario}', 'Resultados · {scenario}', 'Résultats · {scenario}', '结果 · {scenario}', 'Sonuçlar · {scenario}', 'Resultater · {scenario}'],
  'mfgsim.kpisAria': ['Baseline and scenario KPIs', 'KPIs für Basislinie und Szenario', 'KPI de la línea base y del escenario', 'KPI de la référence et du scénario', '基线与场景 KPI', 'Temel durum ve senaryo KPI’ları', 'KPI’er for basislinje og scenarie'],
  'mfgsim.baselineValue': ['Baseline: {value}', 'Basislinie: {value}', 'Línea base: {value}', 'Référence : {value}', '基线：{value}', 'Temel durum: {value}', 'Basislinje: {value}'],
  'mfgsim.kpiYield': ['Yield', 'Ausbeute', 'Rendimiento', 'Rendement', '良率', 'Verim', 'Udbytte'],
  'mfgsim.kpiWip': ['WIP', 'Umlauf\u00ADbestand (WIP)', 'Producto en curso (WIP)', 'En-cours (WIP)', '在制品（WIP）', 'Yarı Mamul (WIP)', 'Varer i arbejde (WIP)'],
  'mfgsim.kpiBacklog': ['Backlog (end)', 'Auftrags\u00ADrückstand (Ende)', 'Pedidos pendientes (final)', 'Commandes en attente (fin)', '积压订单（期末）', 'Bekleyen Siparişler (dönem sonu)', 'Ordre\u00ADefterslæb (slut)'],
  'mfgsim.impact': ['Key Impacts vs Baseline', 'Wichtigste Auswirkungen gegenüber der Basislinie', 'Principales impactos frente a la línea base', 'Principaux impacts par rapport à la référence', '相对基线的主要影响', 'Temel Duruma Göre Başlıca Etkiler', 'Vigtigste konsekvenser i forhold til basislinjen'],
  'mfgsim.comparison': ['Baseline vs Scenario Comparison', 'Vergleich: Basislinie und Szenario', 'Comparación: línea base y escenario', 'Comparaison : référence et scénario', '基线与场景对比', 'Temel Durum ve Senaryo Karşılaştırması', 'Sammenligning: basislinje og scenarie'],
  'mfgsim.baseline': ['Baseline', 'Basislinie', 'Línea base', 'Référence', '基线', 'Temel durum', 'Basislinje'],
  'mfgsim.scenario': ['Scenario', 'Szenario', 'Escenario', 'Scénario', '场景', 'Senaryo', 'Scenarie'],

  'mfgsim.outputChart': ['Daily Production Output', 'Täglicher Produktionsausstoß', 'Volumen de producción diario', 'Volume de production quotidien', '每日生产产量', 'Günlük Üretim Çıktısı', 'Dagligt produktionsoutput'],
  'mfgsim.outputAxes': ['Time (days) · {unit}', 'Zeit (Tage) · {unit}', 'Tiempo (días) · {unit}', 'Temps (jours) · {unit}', '时间（天） · {unit}', 'Zaman (gün) · {unit}', 'Tid (dage) · {unit}'],
  'mfgsim.day': ['Day {n}', 'Tag {n}', 'Día {n}', 'Jour {n}', '第 {n} 天', '{n}. gün', 'Dag {n}'],
  'mfgsim.chartDemand': ['Demand', 'Nachfrage', 'Demanda', 'Demande', '需求', 'Talep', 'Efterspørgsel'],
  'mfgsim.chartBaselineOutput': ['Baseline output', 'Ausstoß (Basislinie)', 'Producción (línea base)', 'Production (référence)', '基线产量', 'Çıktı (temel durum)', 'Output (basislinje)'],
  'mfgsim.chartScenarioOutput': ['Scenario output', 'Ausstoß (Szenario)', 'Producción (escenario)', 'Production (scénario)', '场景产量', 'Çıktı (senaryo)', 'Output (scenarie)'],

  'mfgsim.utilChart': ['Station Utilization', 'Stationsauslastung', 'Utilización de las estaciones', 'Utilisation des postes', '工位利用率', 'İstasyon Kullanım Oranı', 'Stationsudnyttelse'],
  'mfgsim.utilHint': ['% of available capacity · watch ≥ {watch} · critical ≥ {critical}', '% der verfügbaren Kapazität · beobachten ≥ {watch} · kritisch ≥ {critical}', '% de la capacidad disponible · vigilar ≥ {watch} · crítico ≥ {critical}', '% de la capacité disponible · à surveiller ≥ {watch} · critique ≥ {critical}', '占可用产能的百分比 · 关注 ≥ {watch} · 严重 ≥ {critical}', 'Kullanılabilir kapasitenin yüzdesi · izle ≥ {watch} · kritik ≥ {critical}', '% af den tilgængelige kapacitet · hold øje ≥ {watch} · kritisk ≥ {critical}'],

  'mfgsim.bottlenecks': ['Bottleneck Analysis', 'Engpassanalyse', 'Análisis de cuellos de botella', "Analyse des goulots d'étranglement", '瓶颈分析', 'Darboğaz Analizi', 'Flaskehalsanalyse'],
  'mfgsim.thStation': ['Station', 'Station', 'Estación', 'Poste', '工位', 'İstasyon', 'Station'],
  'mfgsim.thLoad': ['Load', 'Auslastung', 'Carga', 'Charge', '负荷', 'Yük', 'Belastning'],
  'mfgsim.thQueue': ['Queue', 'Warteschlange', 'Cola', "File d'attente", '排队量', 'Kuyruk', 'Kø'],
  'mfgsim.thSeverity': ['Severity', 'Schweregrad', 'Gravedad', 'Gravité', '严重程度', 'Önem Derecesi', 'Alvorlighed'],
  'mfgsim.sevOk': ['OK', 'OK', 'OK', 'OK', '正常', 'Normal', 'OK'],
  'mfgsim.sevWatch': ['Watch', 'Beobachten', 'Vigilar', 'À surveiller', '关注', 'İzle', 'Hold øje'],
  'mfgsim.sevCritical': ['Critical', 'Kritisch', 'Crítico', 'Critique', '严重', 'Kritik', 'Kritisk'],

  'mfgsim.runLog': ['Run Log', 'Laufprotokoll', 'Registro de ejecuciones', 'Journal des exécutions', '运行日志', 'Çalıştırma Günlüğü', 'Kørselslog'],
  'mfgsim.runLogEmpty': ['No runs yet in this session — the initial baseline result is shown above.', 'In dieser Sitzung gab es noch keine Läufe — oben wird das anfängliche Ergebnis der Basislinie gezeigt.', 'Aún no hay ejecuciones en esta sesión — arriba se muestra el resultado inicial de la línea base.', "Aucune exécution dans cette session pour l'instant — le résultat initial de référence est affiché ci-dessus.", '本次会话尚无运行——上方显示的是初始基线结果。', 'Bu oturumda henüz çalıştırma yok — yukarıda başlangıçtaki temel durum sonucu gösteriliyor.', 'Ingen kørsler i denne session endnu — det indledende basislinjeresultat vises ovenfor.'],
  'mfgsim.runLogSeed': ['seed {seed}', 'Startwert {seed}', 'semilla {seed}', 'graine {seed}', '种子 {seed}', 'tohum {seed}', 'startværdi {seed}'],
  'mfgsim.durationMs': ['{ms} ms', '{ms} ms', '{ms} ms', '{ms} ms', '{ms} 毫秒', '{ms} ms', '{ms} ms'],

  // ImpactSummary (ortak bilesen)
  'impact.title': ['Key Impacts', 'Wichtigste Auswirkungen', 'Principales impactos', 'Principaux impacts', '主要影响', 'Başlıca Etkiler', 'Vigtigste konsekvenser'],
  'impact.scenario': ['Scenario: {name}', 'Szenario: {name}', 'Escenario: {name}', 'Scénario : {name}', '场景：{name}', 'Senaryo: {name}', 'Scenarie: {name}'],
  'impact.outlookPositive': ['Positive Outlook', 'Positiver Ausblick', 'Perspectiva positiva', 'Perspective positive', '前景向好', 'Olumlu Görünüm', 'Positive udsigter'],
  'impact.outlookNegative': ['Negative Outlook', 'Negativer Ausblick', 'Perspectiva negativa', 'Perspective négative', '前景不佳', 'Olumsuz Görünüm', 'Negative udsigter'],
  'impact.outlookMixed': ['Mixed Results', 'Gemischte Ergebnisse', 'Resultados mixtos', 'Résultats mitigés', '结果好坏参半', 'Karışık Sonuçlar', 'Blandede resultater'],
  'impact.improvements': ['Improvements', 'Verbesserungen', 'Mejoras', 'Améliorations', '改善项', 'İyileşmeler', 'Forbedringer'],
  'impact.concerns': ['Concerns', 'Verschlechterungen', 'Empeoramientos', 'Dégradations', '恶化项', 'Kötüleşmeler', 'Forværringer'],
  'impact.unchanged': ['Unchanged', 'Unverändert', 'Sin cambios', 'Inchangés', '无变化', 'Değişmeyenler', 'Uændrede'],
  'impact.summary': ['Summary Analysis', 'Zusammenfassung', 'Resumen del análisis', 'Synthèse', '分析摘要', 'Özet Analiz', 'Sammenfatning'],
  'impact.positive': ['Positive:', 'Positiv:', 'Positivo:', 'Positif :', '积极：', 'Olumlu:', 'Positivt:'],
  'impact.attention': ['Attention needed:', 'Aufmerksamkeit nötig:', 'Requiere atención:', 'À surveiller :', '需要关注：', 'Dikkat gerektiriyor:', 'Kræver opmærksomhed:'],

  // ComparisonView (ortak bilesen)
  'compare.title': ['Current vs. Scenario Comparison', 'Vergleich: Ist-Zustand und Szenario', 'Comparación: situación actual y escenario', 'Comparaison : situation actuelle et scénario', '现状与场景对比', 'Mevcut Durum ve Senaryo Karşılaştırması', 'Sammenligning: nuværende tilstand og scenarie'],
  'compare.subtitle': ['Side-by-side analysis of current state vs. simulated scenario', 'Gegenüberstellung von Ist-Zustand und simuliertem Szenario', 'Análisis comparativo de la situación actual y el escenario simulado', 'Analyse comparée de la situation actuelle et du scénario simulé', '现状与仿真场景的并排分析', 'Mevcut durum ile simüle edilen senaryonun yan yana analizi', 'Sammenstilling af den nuværende tilstand og det simulerede scenarie'],
  'compare.metrics': ['Metric Comparison', 'Kennzahlenvergleich', 'Comparación de métricas', 'Comparaison des indicateurs', '指标对比', 'Metrik Karşılaştırması', 'Sammenligning af nøgletal'],
  'compare.visual': ['Visual Comparison', 'Grafischer Vergleich', 'Comparación visual', 'Comparaison visuelle', '图形对比', 'Görsel Karşılaştırma', 'Visuel sammenligning'],
  'compare.metric': ['Metric', 'Kennzahl', 'Métrica', 'Indicateur', '指标', 'Metrik', 'Nøgletal'],
  'compare.current': ['Current', 'Aktuell', 'Actual', 'Actuel', '当前', 'Mevcut', 'Nuværende'],
  'compare.scenario': ['Scenario', 'Szenario', 'Escenario', 'Scénario', '场景', 'Senaryo', 'Scenarie'],
  'compare.change': ['Change', 'Änderung', 'Variación', 'Variation', '变化', 'Değişim', 'Ændring'],
  'compare.better': ['Improvement', 'Verbesserung', 'Mejora', 'Amélioration', '改善', 'İyileşme', 'Forbedring'],
  'compare.worse': ['Deterioration', 'Verschlechterung', 'Empeoramiento', 'Dégradation', '恶化', 'Kötüleşme', 'Forværring'],
  'compare.noChange': ['No change', 'Keine Änderung', 'Sin cambios', 'Aucune variation', '无变化', 'Değişim yok', 'Ingen ændring'],
});
