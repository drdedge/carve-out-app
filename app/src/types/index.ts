export interface Company {
  id: string;
  name: string;
  ticker: string;
  index: string;
  isDemo?: boolean;
}

export interface Period {
  id: string;
  display: string;
  year: number | null;
  quarter: number | null;
  half: number | null;
  month: number | null;
  sortKey: string;
  raw: string;
}

export interface Signal {
  id: string;
  companyId: string;
  companyName: string;
  ticker: string;
  index: string;
  signalType: string;
  title: string;
  periodId: string;
  periodDisplay: string;
  year: number | null;
  quarter: number | null;
  half: number | null;
  month: number | null;
  sortKey: string;
  sourceType: string;
  sourceFile: string;
  summary: string;
  evidenceExcerpt: string;
  confidence: number;
  rawEventTime: string;
}

export interface Metadata {
  indexes: string[];
  signalTypes: string[];
  sourceTypes: string[];
  companies: Company[];
  periods: Period[];
  generatedAt: string;
}

export interface PeriodData {
  periodDisplay: string;
  sortKey: string;
  signalCount: number;
  totalConfidence: number;
  avgConfidence: number;
  signalTypes: Record<string, number>;
}

export interface CompanySummary {
  name: string;
  ticker: string;
  byPeriod: Record<string, PeriodData>;
}

export interface IndexSummaries {
  [index: string]: {
    [companyId: string]: CompanySummary;
  };
}

export interface Filters {
  selectedIndexes: string[];
  selectedCompanies: string[];
  selectedSignalTypes: string[];
  lookbackMonths: number;
}

export interface NewsItem {
  title: string;
  link: string;
  date: string;
  summary?: string;
  type?: string;
}

export interface ExecutiveChange {
  name: string;
  title: string;
  action: 'left' | 'joined';
  date: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  ticker: string;
  index: string;
  industry: string;
  description: string;
  productsServices: string[];
  revenue: string;
  employees: number;
  website: string;
  newsItems: NewsItem[];
  executiveChanges: ExecutiveChange[];
}

export interface FinancialDataPoint {
  period: string;
  value: number;
  unit: string;
}

export interface BusinessSegment {
  name: string;
  revenue: number;
  percentage: number;
}

export interface CompanyFinancials {
  revenue: FinancialDataPoint[];
  ebitda: FinancialDataPoint[];
  capex: FinancialDataPoint[];
  segments: BusinessSegment[];
}

export interface AllCompanyProfiles {
  [companyId: string]: CompanyProfile;
}

export interface AllCompanyFinancials {
  [companyId: string]: CompanyFinancials;
}
