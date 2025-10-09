import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilterStore } from '../store/useFilterStore';
import SignalModal from '../components/SignalModal';
import SignalTooltip from '../components/SignalTooltip';
import type { Metadata, Signal, IndexSummaries } from '../types';

interface Props {
  metadata: Metadata;
  signals: Signal[];
  summaries: IndexSummaries;
}

type MetricType = 'count' | 'total' | 'avg';
type SortField = 'company' | string; // company or period id
type SortDirection = 'asc' | 'desc';

const HistoricOverview = ({ metadata, signals }: Props) => {
  const navigate = useNavigate();
  const { selectedIndexes, selectedCompanies, selectedSignalTypes } = useFilterStore();
  const [metric, setMetric] = useState<MetricType>('count');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSignals, setSelectedSignals] = useState<Signal[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [sortField, setSortField] = useState<SortField>('company');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Get all periods from Q1 2020 onwards, sorted chronologically
  const allPeriods = useMemo(() => {
    const sorted = [...metadata.periods].sort((a, b) => a.sortKey.localeCompare(b.sortKey));

    // Find index of Q1 2020 (sortKey would be "2020-03" based on our quarter mapping)
    const q1_2020_index = sorted.findIndex(p => p.sortKey >= "2020-03");

    // If Q1 2020 exists, return from that point onwards; otherwise return all periods
    return q1_2020_index >= 0 ? sorted.slice(q1_2020_index) : sorted;
  }, [metadata]);

  // Period range slider state
  const [periodRangeStart, setPeriodRangeStart] = useState(0);
  const [periodRangeEnd, setPeriodRangeEnd] = useState(allPeriods.length - 1);

  // Filtered periods based on slider
  const periods = useMemo(() => {
    return allPeriods.slice(periodRangeStart, periodRangeEnd + 1);
  }, [allPeriods, periodRangeStart, periodRangeEnd]);

  // Filter signals based on global filters
  const filteredSignals = useMemo(() => {
    return signals.filter(s => {
      // Index filter
      const indexMatch = selectedIndexes.length === 0 || selectedIndexes.includes(s.index);

      // Company filter
      const companyMatch = selectedCompanies.length === 0 || selectedCompanies.includes(s.companyId);

      // Signal type filter
      const signalTypeMatch = selectedSignalTypes.length === 0 || selectedSignalTypes.includes(s.signalType);

      return indexMatch && companyMatch && signalTypeMatch;
    });
  }, [signals, selectedIndexes, selectedCompanies, selectedSignalTypes]);

  // Get ALL companies based on index filter (not just those with signals)
  const companies = useMemo(() => {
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

  // Build heatmap data - include ALL companies
  const heatmapData = useMemo(() => {
    const data = companies.map((company, rowIndex) => {
      const row: any = {
        company: company.name,
        companyId: company.id,
        ticker: company.ticker,
        rowIndex
      };

      periods.forEach((period, colIndex) => {
        const periodSignals = filteredSignals.filter(
          s => s.companyId === company.id && s.periodId === period.id
        );

        const count = periodSignals.length;
        const total = periodSignals.reduce((sum, s) => sum + s.confidence, 0);
        const avg = count > 0 ? total / count : 0;

        row[`${period.id}_value`] = metric === 'count' ? count : metric === 'total' ? total : avg;
        row[`${period.id}_signals`] = periodSignals;
        row[`${period.id}_colIndex`] = colIndex;
      });

      return row;
    });

    // Sort data
    return data.sort((a, b) => {
      let aVal, bVal;

      if (sortField === 'company') {
        aVal = a.company;
        bVal = b.company;
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        aVal = a[`${sortField}_value`] || 0;
        bVal = b[`${sortField}_value`] || 0;
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
    });
  }, [companies, periods, filteredSignals, metric, sortField, sortDirection]);

  // Get color for cell based on value (red to green gradient)
  const getCellColor = (value: number) => {
    if (value === 0) return 'bg-gray-50 text-gray-400';

    const max = metric === 'count' ? 5 : metric === 'total' ? 3 : 1;
    const intensity = Math.min(value / max, 1);

    // Red (high) to green (low) gradient
    if (intensity >= 0.8) return 'bg-red-600 text-white';
    if (intensity >= 0.6) return 'bg-red-400 text-white';
    if (intensity >= 0.4) return 'bg-yellow-400 text-gray-900';
    if (intensity >= 0.2) return 'bg-green-400 text-gray-900';
    return 'bg-green-600 text-white';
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

  const handleCellClick = (companyName: string, period: string, signals: Signal[]) => {
    if (signals.length > 0) {
      setSelectedSignals(signals);
      setModalTitle(`${companyName} - ${period}`);
      setModalOpen(true);
    }
  };

  const handleCellHover = (e: React.MouseEvent, rowIndex: number, colIndex: number) => {
    setHoveredCell({ row: rowIndex, col: colIndex });
    setTooltipPosition({ x: e.clientX, y: e.clientY });
  };

  const handleCellLeave = () => {
    setHoveredCell(null);
  };

  const handleCompanyClick = (companyId: string) => {
    // Navigate to company deep dive
    navigate(`/company?id=${companyId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Historic Overview</h2>
          <p className="text-sm text-gray-600 mt-1">
            Signal trends over time - Click cells for details, click company names to dive deeper
          </p>
        </div>
        <div className="flex items-center gap-6">
          {/* Period Range Slider */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600 font-medium whitespace-nowrap">From:</span>
              <span className="text-xs font-bold text-accent min-w-[55px]">{allPeriods[periodRangeStart]?.display}</span>
            </div>

            <div className="relative w-64 h-6">
              {/* Background track */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 rounded-full"></div>

              {/* Active range indicator */}
              <div
                className="absolute top-1/2 h-1 bg-accent -translate-y-1/2 rounded-full pointer-events-none"
                style={{
                  left: `${(periodRangeStart / (allPeriods.length - 1)) * 100}%`,
                  right: `${100 - (periodRangeEnd / (allPeriods.length - 1)) * 100}%`
                }}
              ></div>

              {/* Start slider */}
              <input
                type="range"
                min={0}
                max={allPeriods.length - 1}
                value={periodRangeStart}
                onChange={(e) => {
                  const newStart = parseInt(e.target.value);
                  if (newStart <= periodRangeEnd) {
                    setPeriodRangeStart(newStart);
                  }
                }}
                className="absolute w-full appearance-none bg-transparent cursor-pointer range-slider"
                style={{ top: 0, height: '24px' }}
              />

              {/* End slider */}
              <input
                type="range"
                min={0}
                max={allPeriods.length - 1}
                value={periodRangeEnd}
                onChange={(e) => {
                  const newEnd = parseInt(e.target.value);
                  if (newEnd >= periodRangeStart) {
                    setPeriodRangeEnd(newEnd);
                  }
                }}
                className="absolute w-full appearance-none bg-transparent cursor-pointer range-slider"
                style={{ top: 0, height: '24px' }}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600 font-medium whitespace-nowrap">To:</span>
              <span className="text-xs font-bold text-accent min-w-[55px]">{allPeriods[periodRangeEnd]?.display}</span>
            </div>
          </div>

          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value as MetricType)}
            className="px-4 py-2 text-sm rounded-md border border-secondary shadow-sm focus:border-accent focus:ring-accent bg-white hover:border-gray-400 transition-colors"
          >
            <option value="count">Signal Count</option>
            <option value="total">Total Confidence</option>
            <option value="avg">Avg Confidence</option>
          </select>
        </div>
      </div>

      {/* Heatmap Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden border-2 border-gray-300">
        <div className="overflow-x-auto overflow-y-auto max-h-[600px]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0 z-20">
              <tr>
                <th
                  className="sticky left-0 z-30 bg-gray-50 px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider border-r border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('company')}
                >
                  <div className="flex items-center gap-2">
                    <span>Company</span>
                    <SortIcon field="company" />
                  </div>
                </th>
                {periods.map(period => (
                  <th
                    key={period.id}
                    className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors min-w-[100px]"
                    onClick={() => handleSort(period.id)}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span>{period.display}</span>
                      <SortIcon field={period.id} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {heatmapData.length === 0 ? (
                <tr>
                  <td colSpan={periods.length + 1} className="px-6 py-12 text-center text-gray-500">
                    No companies match the current filters
                  </td>
                </tr>
              ) : (
                heatmapData.slice(0, 20).map((row) => (
                  <tr key={row.companyId} className="hover:bg-gray-50 transition-colors">
                    <td
                      className="sticky left-0 z-10 bg-white px-6 py-4 text-sm font-semibold text-primary hover:text-accent whitespace-nowrap border-r border-gray-200 cursor-pointer"
                      onClick={() => handleCompanyClick(row.companyId)}
                    >
                      <div className="flex items-center gap-2">
                        <span>{row.company}</span>
                        <span className="text-xs text-gray-500 font-normal">({row.ticker})</span>
                      </div>
                    </td>
                    {periods.map((period) => {
                      const value = row[`${period.id}_value`] || 0;
                      const signals = row[`${period.id}_signals`] || [];
                      const colIndex = row[`${period.id}_colIndex`];
                      const isHovered = hoveredCell?.row === row.rowIndex && hoveredCell?.col === colIndex;

                      return (
                        <td
                          key={period.id}
                          className={`px-4 py-4 text-center text-sm font-medium cursor-pointer transition-all min-w-[100px] ${getCellColor(value)} ${
                            isHovered ? 'ring-2 ring-accent ring-inset scale-105' : ''
                          }`}
                          onClick={() => handleCellClick(row.company, period.display, signals)}
                          onMouseEnter={(e) => handleCellHover(e, row.rowIndex, colIndex)}
                          onMouseMove={(e) => setTooltipPosition({ x: e.clientX, y: e.clientY })}
                          onMouseLeave={handleCellLeave}
                        >
                          {value > 0 ? value.toFixed(metric === 'count' ? 0 : 2) : '-'}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend and Stats */}
      <div className="flex items-center justify-between text-sm">
        <div className="text-gray-600">
          Showing {Math.min(20, heatmapData.length)} of {heatmapData.length} companies across {periods.length} periods ({periods[0]?.display || 'Q1 2020'} - {periods[periods.length - 1]?.display || 'present'}) • {filteredSignals.length} total signals
        </div>
        <div className="flex gap-4 items-center">
          <span className="text-gray-600 font-medium">Signal Intensity:</span>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-600 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">Low</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-400 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-600 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">High</span>
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {hoveredCell !== null && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: `${tooltipPosition.x + 10}px`,
            top: `${tooltipPosition.y + 10}px`
          }}
        >
          {(() => {
            const row = heatmapData[hoveredCell.row];
            const period = periods[hoveredCell.col];
            const signals = row[`${period.id}_signals`] || [];
            return <SignalTooltip signals={signals} companyName={row.company} period={period.display} />;
          })()}
        </div>
      )}

      {/* Signal Modal */}
      <SignalModal
        signals={selectedSignals}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
      />
    </div>
  );
};

export default HistoricOverview;
