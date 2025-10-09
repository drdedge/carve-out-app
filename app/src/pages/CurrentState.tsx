import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilterStore } from '../store/useFilterStore';
import SignalModal from '../components/SignalModal';
import SignalTooltip from '../components/SignalTooltip';
import type { Metadata, Signal } from '../types';

interface Props {
  metadata: Metadata;
  signals: Signal[];
}

type SortField = 'company' | 'total' | string; // company, total, or signal type
type SortDirection = 'asc' | 'desc';

const CurrentState = ({ metadata, signals }: Props) => {
  const navigate = useNavigate();
  const { selectedIndexes, selectedCompanies, selectedSignalTypes, lookbackMonths, setLookbackMonths } = useFilterStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSignals, setSelectedSignals] = useState<Signal[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [sortField, setSortField] = useState<SortField>('company');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Calculate cutoff date
  const cutoffSortKey = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - lookbackMonths, 1);
    return `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}`;
  }, [lookbackMonths]);

  // Filter signals by lookback period and global filters
  const filteredSignals = useMemo(() => {
    return signals.filter(s => {
      // Lookback filter
      if (s.sortKey < cutoffSortKey) return false;

      // Index filter
      const indexMatch = selectedIndexes.length === 0 || selectedIndexes.includes(s.index);

      // Company filter
      const companyMatch = selectedCompanies.length === 0 || selectedCompanies.includes(s.companyId);

      // Signal type filter
      const signalTypeMatch = selectedSignalTypes.length === 0 || selectedSignalTypes.includes(s.signalType);

      return indexMatch && companyMatch && signalTypeMatch;
    });
  }, [signals, cutoffSortKey, selectedIndexes, selectedCompanies, selectedSignalTypes]);

  // Get ALL companies based on filters (not just those with signals)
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

  // Get unique signal types from filtered signals
  const signalTypes = useMemo(() => {
    const types = selectedSignalTypes.length > 0
      ? selectedSignalTypes
      : [...new Set(filteredSignals.map(s => s.signalType))];
    return types.sort();
  }, [filteredSignals, selectedSignalTypes]);

  // Build matrix data - include ALL companies
  const matrixData = useMemo(() => {
    const data = companies.map((company, rowIndex) => {
      const row: any = {
        company: company.name,
        companyId: company.id,
        ticker: company.ticker,
        rowIndex
      };

      signalTypes.forEach((type, colIndex) => {
        const typeSignals = filteredSignals.filter(
          s => s.companyId === company.id && s.signalType === type
        );
        row[`${type}_count`] = typeSignals.length;
        row[`${type}_signals`] = typeSignals;
        row[`${type}_colIndex`] = colIndex;
      });

      // Calculate total
      row.total = signalTypes.reduce((sum, type) => sum + (row[`${type}_count`] || 0), 0);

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
      } else if (sortField === 'total') {
        aVal = a.total;
        bVal = b.total;
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      } else {
        aVal = a[`${sortField}_count`] || 0;
        bVal = b[`${sortField}_count`] || 0;
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
    });
  }, [companies, signalTypes, filteredSignals, sortField, sortDirection]);

  // Get cell color based on count (red to green gradient)
  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-gray-50 text-gray-400';
    if (count === 1) return 'bg-green-400 text-gray-900';
    if (count === 2) return 'bg-yellow-400 text-gray-900';
    if (count === 3) return 'bg-red-400 text-white';
    return 'bg-red-600 text-white';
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

  const handleCellClick = (companyName: string, signalType: string, signals: Signal[]) => {
    if (signals.length > 0) {
      setSelectedSignals(signals);
      setModalTitle(`${companyName} - ${signalType.replace('_SIGNAL', '').replace(/_/g, ' ')}`);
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
    navigate(`/company?id=${companyId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Current State</h2>
          <p className="text-sm text-gray-600 mt-1">
            Recent signals by type - Click cells for details, click company names to dive deeper
          </p>
        </div>
        <div className="flex gap-4">
          <select
            value={lookbackMonths}
            onChange={(e) => setLookbackMonths(Number(e.target.value))}
            className="px-4 py-2 text-sm rounded-md border border-secondary shadow-sm focus:border-accent focus:ring-accent bg-white hover:border-gray-400 transition-colors"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
            <option value={9}>Last 9 months</option>
            <option value={12}>Last 12 months</option>
          </select>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden border-2 border-gray-300">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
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
                {signalTypes.map(type => (
                  <th
                    key={type}
                    className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider max-w-[140px] cursor-pointer hover:bg-gray-100 transition-colors"
                    title={type}
                    onClick={() => handleSort(type)}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="truncate">
                        {type.replace('_SIGNAL', '').replace(/_/g, ' ')}
                      </div>
                      <SortIcon field={type} />
                    </div>
                  </th>
                ))}
                <th
                  className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleSort('total')}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span>Total</span>
                    <SortIcon field="total" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {matrixData.length === 0 ? (
                <tr>
                  <td colSpan={signalTypes.length + 2} className="px-6 py-12 text-center text-gray-500">
                    No companies match the current filters
                  </td>
                </tr>
              ) : (
                matrixData.slice(0, 20).map((row) => {
                  return (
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
                      {signalTypes.map((type) => {
                        const count = row[`${type}_count`] || 0;
                        const signals = row[`${type}_signals`] || [];
                        const colIndex = row[`${type}_colIndex`];
                        const isHovered = hoveredCell?.row === row.rowIndex && hoveredCell?.col === colIndex;

                        return (
                          <td
                            key={type}
                            className={`px-4 py-4 text-center text-sm font-semibold cursor-pointer transition-all ${getCellColor(count)} ${
                              isHovered ? 'ring-2 ring-accent ring-inset scale-105' : ''
                            }`}
                            onClick={() => handleCellClick(row.company, type, signals)}
                            onMouseEnter={(e) => handleCellHover(e, row.rowIndex, colIndex)}
                            onMouseMove={(e) => setTooltipPosition({ x: e.clientX, y: e.clientY })}
                            onMouseLeave={handleCellLeave}
                          >
                            {count > 0 ? count : '-'}
                          </td>
                        );
                      })}
                      <td className="px-4 py-4 text-center text-sm font-bold text-gray-900 bg-gray-50">
                        {row.total}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend and Stats */}
      <div className="flex items-center justify-between text-sm">
        <div className="text-gray-600">
          Showing {Math.min(20, matrixData.length)} of {matrixData.length} companies with {filteredSignals.length} signals from last {lookbackMonths} months
        </div>
        <div className="flex gap-4 items-center">
          <span className="text-gray-600 font-medium">Signal Intensity:</span>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-400 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">1 signal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-400 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">2 signals</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-600 border border-gray-300 rounded"></div>
            <span className="text-xs text-gray-600">3+ signals</span>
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
            const row = matrixData[hoveredCell.row];
            const signalType = signalTypes[hoveredCell.col];
            const signals = row[`${signalType}_signals`] || [];
            return <SignalTooltip signals={signals} companyName={row.company} />;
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

export default CurrentState;
