import { defineMessages } from './define';

/** Surdurulebilirlik sayfasi (yalniz mock veri surumu). */
export const mockSustMessages = defineMessages({
  'sust.subtitle': ['Mock environmental scorecard — energy, carbon, water, waste, circularity', 'Mock-Umwelt-Scorecard — Energie, CO₂, Wasser, Abfall, Kreislauffähigkeit', 'Cuadro de mando ambiental mock — energía, carbono, agua, residuos, circularidad', "Tableau d'indicateurs environnementaux mock — énergie, carbone, eau, déchets, circularité", 'Mock 环境计分卡——能源、碳、水、废弃物、循环性', 'Mock çevresel skor kartı — enerji, karbon, su, atık, döngüsellik', 'Mock-miljøscorecard — energi, CO₂, vand, affald, cirkularitet'],
  'sust.scope': ['Scope:', 'Umfang:', 'Alcance:', 'Périmètre :', '范围：', 'Kapsam:', 'Omfang:'],
  'sust.scopeValue': ['Scope 1 + 2 · site level', 'Scope 1 + 2 · Standortebene', 'Alcance 1 + 2 · nivel de planta', 'Scopes 1 + 2 · niveau du site', '范围 1 + 2 · 工厂级', 'Kapsam 1 + 2 · tesis düzeyi', 'Scope 1 + 2 · fabriksniveau'],

  'sust.scorecard': ['Sustainability Scorecard', 'Nachhaltigkeits-Scorecard', 'Cuadro de mando de sostenibilidad', 'Tableau des indicateurs de durabilité', '可持续性计分卡', 'Sürdürülebilirlik Skor Kartı', 'Scorecard for bæredygtighed'],
  'sust.onTarget': ['on target', 'im Ziel', 'en objetivo', 'cible atteinte', '达标', 'hedefte', 'mål nået'],
  'sust.offTarget': ['off target', 'Ziel verfehlt', 'fuera de objetivo', 'hors cible', '未达标', 'hedef dışı', 'mål ikke nået'],
  'sust.targetWindow': ['Target: {value} · {window}', 'Ziel: {value} · {window}', 'Objetivo: {value} · {window}', 'Cible : {value} · {window}', '目标：{value} · {window}', 'Hedef: {value} · {window}', 'Mål: {value} · {window}'],
  'sust.noTargetWindow': ['No target · {window}', 'Kein Ziel · {window}', 'Sin objetivo · {window}', 'Pas de cible · {window}', '无目标 · {window}', 'Hedef yok · {window}', 'Intet mål · {window}'],
  'sust.expectedSource': ['Expected source: {source}', 'Erwartete Quelle: {source}', 'Fuente prevista: {source}', 'Source prévue : {source}', '预期来源：{source}', 'Beklenen kaynak: {source}', 'Forventet kilde: {source}'],

  'sust.trend': ['Energy & Carbon Intensity Trend', 'Trend der Energie- & CO₂-Intensität', 'Tendencia de la intensidad energética y de carbono', "Tendance de l'intensité énergétique et carbone", '能耗与碳排放强度趋势', 'Enerji ve Karbon Yoğunluğu Eğilimi', 'Udvikling i energi- og CO₂-intensitet'],
  'sust.trendHint': ['Last 12 months · kWh/unit (left) · kg CO2e/unit (right)', 'Letzte 12 Monate · kWh/Stk. (links) · kg CO₂e/Stk. (rechts)', 'Últimos 12 meses · kWh/ud. (izquierda) · kg CO₂e/ud. (derecha)', '12 derniers mois · kWh/unité (à gauche) · kg CO₂e/unité (à droite)', '近 12 个月 · kWh/件（左轴） · kg CO₂e/件（右轴）', 'Son 12 ay · kWh/adet (sol) · kg CO₂e/adet (sağ)', 'Seneste 12 måneder · kWh/enhed (venstre) · kg CO₂e/enhed (højre)'],
  'sust.seriesEnergy': ['Energy (kWh/unit)', 'Energie (kWh/Stk.)', 'Energía (kWh/ud.)', 'Énergie (kWh/unité)', '能耗（kWh/件）', 'Enerji (kWh/adet)', 'Energi (kWh/enhed)'],
  'sust.seriesEnergyTarget': ['Energy target', 'Energieziel', 'Objetivo de energía', 'Cible énergie', '能耗目标', 'Enerji hedefi', 'Energimål'],
  'sust.seriesCarbon': ['Carbon (kg CO2e/unit)', 'CO₂ (kg CO₂e/Stk.)', 'Carbono (kg CO₂e/ud.)', 'Carbone (kg CO₂e/unité)', '碳排放（kg CO₂e/件）', 'Karbon (kg CO₂e/adet)', 'CO₂ (kg CO₂e/enhed)'],

  'sust.breakdown': ['Energy by Process', 'Energie nach Prozess', 'Energía por proceso', 'Énergie par procédé', '各环节能耗', 'Sürece Göre Enerji', 'Energi pr. proces'],
  'sust.breakdownHint': ['Last 30 days · kWh · total {total} kWh', 'Letzte 30 Tage · kWh · gesamt {total} kWh', 'Últimos 30 días · kWh · total {total} kWh', '30 derniers jours · kWh · total {total} kWh', '近 30 天 · kWh · 合计 {total} kWh', 'Son 30 gün · kWh · toplam {total} kWh', 'Seneste 30 dage · kWh · i alt {total} kWh'],
  'sust.seriesEnergyKwh': ['Energy (kWh)', 'Energie (kWh)', 'Energía (kWh)', 'Énergie (kWh)', '能耗（kWh）', 'Enerji (kWh)', 'Energi (kWh)'],
  'sust.thProcess': ['Process', 'Prozess', 'Proceso', 'Procédé', '环节', 'Süreç', 'Proces'],
  'sust.thKwh': ['kWh', 'kWh', 'kWh', 'kWh', 'kWh', 'kWh', 'kWh'],
  'sust.thShare': ['Share', 'Anteil', 'Porcentaje', 'Part', '占比', 'Pay', 'Andel'],
  'sust.thCarbon': ['kg CO2e', 'kg CO₂e', 'kg CO₂e', 'kg CO₂e', 'kg CO₂e', 'kg CO₂e', 'kg CO₂e'],

  'sust.actions': ['Circularity & Reduction Actions', 'Maßnahmen für Kreislauffähigkeit & Reduktion', 'Acciones de circularidad y reducción', 'Actions de circularité et de réduction', '循环性与减排措施', 'Döngüsellik ve Azaltım Aksiyonları', 'Tiltag for cirkularitet og reduktion'],
  'sust.actionsHint': ['Improvement backlog with owner, due month and expected annual CO2e reduction.', 'Verbesserungsliste mit Verantwortlichen, Fälligkeitsmonat und erwarteter jährlicher CO₂e-Einsparung.', 'Lista de mejoras pendientes con responsable, mes de vencimiento y reducción anual prevista de CO₂e.', "Liste des améliorations à mener avec responsable, mois d'échéance et réduction annuelle attendue de CO₂e.", '改进待办清单，含负责人、到期月份和预期年度 CO₂e 减排量。', 'Sorumlusu, termin ayı ve beklenen yıllık CO₂e azaltımıyla iyileştirme iş listesi.', 'Forbedringsliste med ansvarlig, forfaldsmåned og forventet årlig CO₂e-reduktion.'],
  'sust.expectedTotal': ['Expected total −{value} t CO2e/yr', 'Erwartete Summe −{value} t CO₂e/Jahr', 'Total previsto −{value} t CO₂e/año', 'Total attendu −{value} t CO₂e/an', '预期合计 −{value} t CO₂e/年', 'Beklenen toplam −{value} t CO₂e/yıl', 'Forventet i alt −{value} t CO₂e/år'],
  'sust.ownerDue': ['{owner} · due {date}', '{owner} · fällig {date}', '{owner} · vence en {date}', '{owner} · échéance {date}', '{owner} · 截止 {date}', '{owner} · termin {date}', '{owner} · frist {date}'],
  'sust.co2Reduction': ['−{value} t CO2e/yr', '−{value} t CO₂e/Jahr', '−{value} t CO₂e/año', '−{value} t CO₂e/an', '−{value} t CO₂e/年', '−{value} t CO₂e/yıl', '−{value} t CO₂e/år'],
});
