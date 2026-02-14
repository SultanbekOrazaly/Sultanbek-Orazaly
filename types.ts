
export type ClusterName = 'Лидеры' | 'Устойчивая середина' | 'Требующие внимания';
export type LocationType = 'Город' | 'Село';

export interface SchoolData {
  id: number;
  School_Name: string;
  Region: string;
  Cluster_Name: ClusterName;
  Pct_High_Cat: number;
  Pct_STEM_Masters: number;
  Load: number;
  Students: number;
  Location: LocationType;
}

export interface ClusterStats {
  name: ClusterName;
  avgHighCat: number;
  avgStemMasters: number;
  avgLoad: number;
  mainLocation: LocationType;
  strength: string;
  weakness: string;
  count: number;
}

export interface ReportSummary {
  totalSchools: number;
  avgQuality: number;
  avgStem: number;
  avgLoad: number;
  pieData: { name: string; value: number; color: string }[];
  locationData: { name: ClusterName; urban: number; rural: number }[];
  comparisonData: { name: string; total: number; stem: number }[];
  scatterData: { x: number; y: number; cluster: string; name: string }[];
  top5: SchoolData[];
  clusterProfiles: ClusterStats[];
}
