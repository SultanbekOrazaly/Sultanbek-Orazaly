
import { SchoolData, ClusterName, LocationType, ReportSummary, ClusterStats } from '../types';

const CLUSTERS: ClusterName[] = ['Лидеры', 'Устойчивая середина', 'Требующие внимания'];
const REGIONS = ["Шымкент", "Алматы", "Астана", "Караганды", "Актобе", "Туркестан", "Акмола", "ВКО"];
const COLORS = {
  'Лидеры': '#4f46e5',
  'Устойчивая середина': '#10b981',
  'Требующие внимания': '#ef4444'
};

const BASE_STATS: Record<ClusterName, { high: number, stem: number, load: number, urbanProb: number, count: number, strength: string, weakness: string }> = {
  'Лидеры': { 
    high: 62.4, stem: 48.1, load: 11.2, urbanProb: 0.8, count: 35,
    strength: "Высочайшая концентрация мастеров и исследователей.",
    weakness: "Риск выгорания из-за высоких ожиданий."
  },
  'Устойчивая середина': { 
    high: 38.2, stem: 22.5, load: 13.5, urbanProb: 0.5, count: 98,
    strength: "Стабильный кадровый состав, баланс нагрузки.",
    weakness: "Застой в профессиональном росте."
  },
  'Требующие внимания': { 
    high: 15.3, stem: 5.8, load: 16.8, urbanProb: 0.2, count: 49,
    strength: "Молодой коллектив (потенциально).",
    weakness: "Острый дефицит наставников (мастеров) и перегрузка."
  }
};

export function generateReportData(): { schools: SchoolData[], summary: ReportSummary } {
  const schools: SchoolData[] = [];
  let idCounter = 1;

  CLUSTERS.forEach(cluster => {
    const config = BASE_STATS[cluster];
    for (let i = 0; i < config.count; i++) {
      const highCat = Math.max(0, Math.min(100, config.high + (Math.random() - 0.5) * 20));
      const stem = Math.max(0, Math.min(100, config.stem + (Math.random() - 0.5) * 15));
      const load = Math.max(4, config.load + (Math.random() - 0.5) * 8);
      const location: LocationType = Math.random() < config.urbanProb ? 'Город' : 'Село';
      const region = REGIONS[Math.floor(Math.random() * REGIONS.length)];
      const students = Math.floor(load * (15 + Math.random() * 50));

      schools.push({
        id: idCounter++,
        School_Name: `Школа №${idCounter} (${region})`,
        Region: region,
        Cluster_Name: cluster,
        Pct_High_Cat: Number(highCat.toFixed(1)),
        Pct_STEM_Masters: Number(stem.toFixed(1)),
        Load: Number(load.toFixed(1)),
        Students: students,
        Location: location
      });
    }
  });

  // Calculate metrics
  const totalSchools = schools.length;
  const avgQuality = schools.reduce((a, b) => a + b.Pct_High_Cat, 0) / totalSchools;
  const avgStem = schools.reduce((a, b) => a + b.Pct_STEM_Masters, 0) / totalSchools;
  const avgLoad = schools.reduce((a, b) => a + b.Load, 0) / totalSchools;

  const pieData = CLUSTERS.map(c => ({
    name: c,
    value: BASE_STATS[c].count,
    color: COLORS[c]
  }));

  const locationData = CLUSTERS.map(c => ({
    name: c,
    urban: schools.filter(s => s.Cluster_Name === c && s.Location === 'Город').length,
    rural: schools.filter(s => s.Cluster_Name === c && s.Location === 'Село').length
  }));

  const comparisonData = CLUSTERS.map(c => ({
    name: c,
    total: BASE_STATS[c].high,
    stem: BASE_STATS[c].stem
  }));

  const scatterData = schools.map(s => ({
    x: s.Students,
    y: s.Pct_High_Cat,
    cluster: s.Cluster_Name,
    name: s.School_Name
  }));

  const top5 = [...schools]
    .filter(s => s.Cluster_Name === 'Лидеры')
    .sort((a, b) => b.Pct_High_Cat - a.Pct_High_Cat)
    .slice(0, 5);

  const clusterProfiles: ClusterStats[] = CLUSTERS.map(c => ({
    name: c,
    avgHighCat: BASE_STATS[c].high,
    avgStemMasters: BASE_STATS[c].stem,
    avgLoad: BASE_STATS[c].load,
    mainLocation: BASE_STATS[c].urbanProb > 0.5 ? 'Город' : 'Село',
    strength: BASE_STATS[c].strength,
    weakness: BASE_STATS[c].weakness,
    count: BASE_STATS[c].count
  }));

  return {
    schools,
    summary: {
      totalSchools,
      avgQuality,
      avgStem,
      avgLoad,
      pieData,
      locationData,
      comparisonData,
      scatterData,
      top5,
      clusterProfiles
    }
  };
}
