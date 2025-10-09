import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFilterStore } from '../store/useFilterStore';
import SignalModal from '../components/SignalModal';
import type { Metadata, Signal, AllCompanyProfiles, AllCompanyFinancials } from '../types';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Props {
  metadata: Metadata;
  signals: Signal[];
  profiles: AllCompanyProfiles;
  financials: AllCompanyFinancials;
}

const COLORS = ['#d0353b', '#3f4143', '#99a0a1', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6'];

type SortField = 'date' | 'type' | 'title' | 'confidence' | 'source';
type SortDirection = 'asc' | 'desc';

const CompanyDeepDive = ({ metadata, signals, profiles, financials }: Props) => {
  const [searchParams] = useSearchParams();
  const { selectedIndexes, selectedCompanies, selectedSignalTypes } = useFilterStore();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'news' | 'signals'>('overview');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSignals, setSelectedSignals] = useState<Signal[]>([]);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Get filtered companies based on global filters
  const availableCompanies = useMemo(() => {
    let filtered = metadata.companies;

    // Apply index filter
    if (selectedIndexes.length > 0 && !selectedIndexes.includes('ALL')) {
      filtered = filtered.filter(c => selectedIndexes.includes(c.index));
    }

    // Apply company filter
    if (selectedCompanies.length > 0) {
      filtered = filtered.filter(c => selectedCompanies.includes(c.id));
    }

    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [metadata.companies, selectedIndexes, selectedCompanies]);

  // Initialize from URL params or filters
  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl && metadata.companies.find(c => c.id === idFromUrl)) {
      setSelectedCompanyId(idFromUrl);
    } else if (selectedCompanies.length > 0) {
      setSelectedCompanyId(selectedCompanies[0]);
    } else {
      // Get first company from filtered index
      const filteredCompanies = selectedIndexes.length > 0 && !selectedIndexes.includes('ALL')
        ? metadata.companies.filter(c => selectedIndexes.includes(c.index))
        : metadata.companies;
      setSelectedCompanyId(filteredCompanies[0]?.id || metadata.companies[0]?.id || '');
    }
  }, [searchParams, selectedCompanies, selectedIndexes, metadata.companies]);

  // Update selected company if current selection is filtered out
  useEffect(() => {
    if (selectedCompanyId && availableCompanies.length > 0) {
      const isCurrentCompanyAvailable = availableCompanies.some(c => c.id === selectedCompanyId);
      if (!isCurrentCompanyAvailable) {
        setSelectedCompanyId(availableCompanies[0].id);
      }
    }
  }, [availableCompanies, selectedCompanyId]);

  // Get company data
  const selectedCompany = useMemo(() => {
    return metadata.companies.find(c => c.id === selectedCompanyId);
  }, [metadata.companies, selectedCompanyId]);

  const companyProfile = useMemo(() => {
    return selectedCompanyId ? profiles[selectedCompanyId] : null;
  }, [profiles, selectedCompanyId]);

  const companyFinancials = useMemo(() => {
    return selectedCompanyId ? financials[selectedCompanyId] : null;
  }, [financials, selectedCompanyId]);

  // Filter signals for this company
  const companySignals = useMemo(() => {
    let filtered = signals.filter(s => s.companyId === selectedCompanyId);

    // Apply signal type filter
    if (selectedSignalTypes.length > 0) {
      filtered = filtered.filter(s => selectedSignalTypes.includes(s.signalType));
    }

    // Sort signals
    return filtered.sort((a, b) => {
      let aVal, bVal;

      switch (sortField) {
        case 'date':
          aVal = a.sortKey;
          bVal = b.sortKey;
          return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        case 'type':
          aVal = a.signalType;
          bVal = b.signalType;
          return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        case 'title':
          aVal = a.title;
          bVal = b.title;
          return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        case 'confidence':
          aVal = a.confidence;
          bVal = b.confidence;
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        case 'source':
          aVal = a.sourceType;
          bVal = b.sourceType;
          return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        default:
          return 0;
      }
    });
  }, [signals, selectedCompanyId, selectedSignalTypes, sortField, sortDirection]);

  // Timeline data (signals over time)
  const timelineData = useMemo(() => {
    const byPeriod = new Map<string, { period: string; count: number; sortKey: string }>();
    companySignals.forEach(signal => {
      const existing = byPeriod.get(signal.periodId);
      if (existing) {
        existing.count++;
      } else {
        byPeriod.set(signal.periodId, {
          period: signal.periodDisplay,
          count: 1,
          sortKey: signal.sortKey,
        });
      }
    });
    return Array.from(byPeriod.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey)).slice(-12);
  }, [companySignals]);

  // Signal type breakdown
  const signalTypeData = useMemo(() => {
    const counts = new Map<string, number>();
    companySignals.forEach(signal => {
      counts.set(signal.signalType, (counts.get(signal.signalType) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name: name.replace('_SIGNAL', '').replace(/_/g, ' '), value }))
      .sort((a, b) => b.value - a.value);
  }, [companySignals]);

  // Stats
  const stats = useMemo(() => {
    const avgConfidence = companySignals.length > 0
      ? companySignals.reduce((sum, s) => sum + s.confidence, 0) / companySignals.length
      : 0;
    const latestSignal = companySignals[0];
    return {
      total: companySignals.length,
      avgConfidence: avgConfidence.toFixed(2),
      latestSignal: latestSignal ? `${latestSignal.periodDisplay} - ${latestSignal.signalType.replace('_SIGNAL', '').replace(/_/g, ' ')}` : 'N/A',
    };
  }, [companySignals]);

  const handleSignalClick = (signals: Signal[]) => {
    setSelectedSignals(signals);
    setModalOpen(true);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  if (!selectedCompany) {
    return <div className="text-center py-12 text-gray-500">No company selected</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accent rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center gap-4 mb-2">
          <h1 className="text-3xl font-bold">{selectedCompany.name}</h1>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
            {selectedCompany.ticker}
          </span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
            {selectedCompany.index}
          </span>
        </div>
        {companyProfile && (
          <div className="flex items-center gap-4 text-white/80 text-sm">
            <span>{companyProfile.industry}</span>
            <span>•</span>
            <span>{companyProfile.employees?.toLocaleString()} employees</span>
            <span>•</span>
            <span>{companyProfile.revenue}</span>
          </div>
        )}
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-5 border border-gray-200">
          <div className="text-sm font-medium text-gray-600">Total Signals</div>
          <div className="mt-2 text-3xl font-bold text-accent">{stats.total}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-5 border border-gray-200">
          <div className="text-sm font-medium text-gray-600">Avg Confidence</div>
          <div className="mt-2 text-3xl font-bold text-primary">{stats.avgConfidence}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-5 border border-gray-200">
          <div className="text-sm font-medium text-gray-600">Signal Types</div>
          <div className="mt-2 text-3xl font-bold text-secondary">{signalTypeData.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-5 border border-gray-200">
          <div className="text-sm font-medium text-gray-600">Latest Signal</div>
          <div className="mt-2 text-sm font-semibold text-gray-900 line-clamp-2">{stats.latestSignal}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px gap-2">
          {[
            { id: 'overview', label: 'Business Overview' },
            { id: 'financials', label: 'Financial Snapshot' },
            { id: 'news', label: 'Recent News & Leadership' },
            { id: 'signals', label: 'Carve-Out Signals' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-accent text-accent bg-accent/10'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[500px]">
        {/* Business Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {companyProfile ? (
              <>
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Company Description</h3>
                  <p className="text-gray-700 leading-relaxed">{companyProfile.description}</p>
                  {companyProfile.website && (
                    <a
                      href={companyProfile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-4 text-accent hover:text-accent/80 font-medium"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Visit Website
                    </a>
                  )}
                </div>

                {companyProfile.productsServices && companyProfile.productsServices.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Products & Services</h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {companyProfile.productsServices.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700">
                          <svg className="w-5 h-5 text-accent flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-accent/10 to-accent/20 rounded-lg shadow-md p-6 border border-accent/30">
                    <div className="text-sm font-medium text-accent">Industry</div>
                    <div className="mt-2 text-2xl font-bold text-primary">{companyProfile.industry}</div>
                  </div>
                  <div className="bg-gradient-to-br from-primary/10 to-primary/20 rounded-lg shadow-md p-6 border border-primary/30">
                    <div className="text-sm font-medium text-primary">Employees</div>
                    <div className="mt-2 text-2xl font-bold text-primary">{companyProfile.employees?.toLocaleString()}</div>
                  </div>
                  <div className="bg-gradient-to-br from-secondary/10 to-secondary/20 rounded-lg shadow-md p-6 border border-secondary/30">
                    <div className="text-sm font-medium text-secondary">Revenue</div>
                    <div className="mt-2 text-2xl font-bold text-primary">{companyProfile.revenue}</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                <div className="text-center text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg font-medium">No business overview data available for this company</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Financial Snapshot Tab */}
        {activeTab === 'financials' && (
          <div className="space-y-6">
            {companyFinancials ? (
              <>
                {/* Revenue Chart */}
                {companyFinancials.revenue && companyFinancials.revenue.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Revenue Trend (Last 8 Quarters)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={companyFinancials.revenue.slice(-8)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip formatter={(value: any) => `${value} ${companyFinancials.revenue[0].unit}`} />
                        <Legend />
                        <Bar dataKey="value" fill="#d0353b" name="Revenue" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* EBITDA and CAPEX Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {companyFinancials.ebitda && companyFinancials.ebitda.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">EBITDA Trend</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={companyFinancials.ebitda.slice(-8)}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="period" angle={-45} textAnchor="end" height={60} />
                          <YAxis />
                          <Tooltip formatter={(value: any) => `${value} ${companyFinancials.ebitda[0].unit}`} />
                          <Line type="monotone" dataKey="value" stroke="#3f4143" strokeWidth={2} name="EBITDA" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {companyFinancials.capex && companyFinancials.capex.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">CAPEX Trend</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={companyFinancials.capex.slice(-8)}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="period" angle={-45} textAnchor="end" height={60} />
                          <YAxis />
                          <Tooltip formatter={(value: any) => `${value} ${companyFinancials.capex[0].unit}`} />
                          <Line type="monotone" dataKey="value" stroke="#99a0a1" strokeWidth={2} name="CAPEX" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Segment Breakdown */}
                {companyFinancials.segments && companyFinancials.segments.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Business Segment Breakdown</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={companyFinancials.segments as any}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={(entry: any) => `${entry.name}: ${entry.percentage}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="revenue"
                          >
                            {companyFinancials.segments.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="space-y-3">
                        {companyFinancials.segments.map((segment, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                              />
                              <span className="font-medium text-gray-900">{segment.name}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-gray-900">{segment.percentage}%</div>
                              <div className="text-sm text-gray-600">{segment.revenue.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* No financial data message */}
                {(!companyFinancials.revenue || companyFinancials.revenue.length === 0) &&
                 (!companyFinancials.ebitda || companyFinancials.ebitda.length === 0) &&
                 (!companyFinancials.capex || companyFinancials.capex.length === 0) &&
                 (!companyFinancials.segments || companyFinancials.segments.length === 0) && (
                  <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                    <div className="text-center text-gray-500">
                      <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <p className="text-lg font-medium">No financial data available for this company</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                <div className="text-center text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p className="text-lg font-medium">No financial data available for this company</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* News & Leadership Tab */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {companyProfile ? (
              <>
                {/* Recent News */}
                {companyProfile.newsItems && companyProfile.newsItems.length > 0 ? (
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Recent News</h3>
                    <div className="space-y-4">
                      {companyProfile.newsItems.slice(0, 10).map((news, idx) => (
                        <div key={idx} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex-shrink-0 w-2 h-2 mt-2 bg-accent rounded-full" />
                          <div className="flex-1">
                            <a
                              href={news.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent hover:text-accent/80 font-medium hover:underline"
                            >
                              {news.title}
                            </a>
                            <div className="flex items-center gap-4 mt-1">
                              {news.date && (
                                <span className="text-xs text-gray-500">{news.date}</span>
                              )}
                              {news.type && (
                                <span className="text-xs font-medium text-accent bg-accent/10 px-2 py-1 rounded">
                                  {news.type}
                                </span>
                              )}
                            </div>
                            {news.summary && (
                              <p className="text-sm text-gray-600 mt-2">{news.summary}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                    <div className="text-center text-gray-500">
                      <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                      </svg>
                      <p className="text-lg font-medium">No news items available for this company</p>
                    </div>
                  </div>
                )}

                {/* Executive Changes */}
                {companyProfile.executiveChanges && companyProfile.executiveChanges.length > 0 ? (
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Executive Changes</h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">Name</th>
                            <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">Title</th>
                            <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase">Action</th>
                            <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">Date</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {companyProfile.executiveChanges.map((change, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-900">{change.name}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{change.title}</td>
                              <td className="px-4 py-3 text-center">
                                <span
                                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                    change.action === 'joined'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {change.action === 'joined' ? 'Joined' : 'Left'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">{change.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                    <div className="text-center text-gray-500">
                      <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-lg font-medium">No executive changes available for this company</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-12 border border-gray-200">
                <div className="text-center text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                  <p className="text-lg font-medium">No news or leadership data available for this company</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Carve-Out Signals Tab */}
        {activeTab === 'signals' && (
          <div className="space-y-6">
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Timeline Chart */}
              <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Signal Timeline</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="count" stroke="#d0353b" strokeWidth={2} name="Signals" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Signal Type Breakdown */}
              <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Signal Type Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={signalTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={90}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {signalTypeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Signals Table */}
            <div className="bg-white rounded-lg shadow-md border-2 border-gray-300">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">All Signals</h3>
                  <button
                    onClick={() => handleSignalClick(companySignals)}
                    className="px-4 py-2 text-sm font-medium text-accent hover:text-accent/80 hover:bg-accent/10 rounded-md transition-colors"
                    disabled={companySignals.length === 0}
                  >
                    View All Details
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th
                        className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('date')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Date</span>
                          <SortIcon field="date" />
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('type')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Type</span>
                          <SortIcon field="type" />
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('title')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Title</span>
                          <SortIcon field="title" />
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-center text-xs font-bold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('confidence')}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <span>Confidence</span>
                          <SortIcon field="confidence" />
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('source')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Source</span>
                          <SortIcon field="source" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {companySignals.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                          No signals found for this company
                        </td>
                      </tr>
                    ) : (
                      companySignals.slice(0, 20).map((signal) => (
                        <tr
                          key={signal.id}
                          className="hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => handleSignalClick([signal])}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {signal.periodDisplay}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent/10 text-accent">
                              {signal.signalType.replace('_SIGNAL', '').replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 max-w-md">
                            <div className="line-clamp-2" title={signal.title}>
                              {signal.title}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                            <span
                              className={`font-semibold ${
                                signal.confidence >= 0.7
                                  ? 'text-green-600'
                                  : signal.confidence >= 0.5
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {(signal.confidence * 100).toFixed(0)}%
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {signal.sourceType}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {companySignals.length > 20 && (
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-600 text-center">
                  Showing 20 of {companySignals.length} signals (scroll to view more)
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Signal Modal */}
      <SignalModal
        signals={selectedSignals}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${selectedCompany.name} - Signal Details`}
      />
    </div>
  );
};

export default CompanyDeepDive;
