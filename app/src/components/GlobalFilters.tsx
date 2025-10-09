import { useMemo, useState, useRef, useEffect } from 'react';
import { useFilterStore } from '../store/useFilterStore';
import type { Metadata } from '../types';

interface GlobalFiltersProps {
  metadata: Metadata;
}

const GlobalFilters = ({ metadata }: GlobalFiltersProps) => {
  const {
    selectedIndexes,
    selectedCompanies,
    selectedSignalTypes,
    setSelectedIndexes,
    setSelectedCompanies,
    setSelectedSignalTypes,
  } = useFilterStore();

  const [companySearchOpen, setCompanySearchOpen] = useState(false);
  const [signalTypeSearchOpen, setSignalTypeSearchOpen] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const [signalTypeSearch, setSignalTypeSearch] = useState('');

  const companyRef = useRef<HTMLDivElement>(null);
  const signalTypeRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (companyRef.current && !companyRef.current.contains(event.target as Node)) {
        setCompanySearchOpen(false);
      }
      if (signalTypeRef.current && !signalTypeRef.current.contains(event.target as Node)) {
        setSignalTypeSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter companies based on selected indexes
  const availableCompanies = useMemo(() => {
    if (selectedIndexes.length === 0 || selectedIndexes.includes('ALL')) {
      return metadata.companies;
    }
    return metadata.companies.filter(c => selectedIndexes.includes(c.index));
  }, [metadata.companies, selectedIndexes]);

  // Filtered companies for search
  const filteredCompanies = useMemo(() => {
    if (!companySearch) return availableCompanies;
    return availableCompanies.filter(c =>
      c.name.toLowerCase().includes(companySearch.toLowerCase()) ||
      c.ticker.toLowerCase().includes(companySearch.toLowerCase())
    );
  }, [availableCompanies, companySearch]);

  // Filtered signal types for search
  const filteredSignalTypes = useMemo(() => {
    if (!signalTypeSearch) return metadata.signalTypes;
    return metadata.signalTypes.filter(t =>
      t.toLowerCase().includes(signalTypeSearch.toLowerCase())
    );
  }, [metadata.signalTypes, signalTypeSearch]);

  const handleIndexChange = (index: string) => {
    if (index === 'ALL') {
      setSelectedIndexes([]);
      setSelectedCompanies([]);
    } else {
      setSelectedIndexes([index]);
      // Clear company selection when changing index
      setSelectedCompanies([]);
    }
  };

  const handleCompanyToggle = (companyId: string) => {
    if (selectedCompanies.includes(companyId)) {
      setSelectedCompanies(selectedCompanies.filter(id => id !== companyId));
    } else {
      setSelectedCompanies([...selectedCompanies, companyId]);
    }
  };

  const handleSignalTypeToggle = (signalType: string) => {
    if (selectedSignalTypes.includes(signalType)) {
      setSelectedSignalTypes(selectedSignalTypes.filter(t => t !== signalType));
    } else {
      setSelectedSignalTypes([...selectedSignalTypes, signalType]);
    }
  };

  const displayIndex = selectedIndexes.length === 0 || selectedIndexes.includes('ALL')
    ? 'ALL'
    : selectedIndexes[0];

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {/* Index Filter */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-white">Index:</label>
        <select
          value={displayIndex}
          onChange={(e) => handleIndexChange(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-md border-0 bg-white/90 hover:bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-white transition-colors"
        >
          <option value="ALL">All Indexes</option>
          {metadata.indexes.map(idx => (
            <option key={idx} value={idx}>{idx}</option>
          ))}
        </select>
      </div>

      {/* Company Multi-Select */}
      <div className="relative" ref={companyRef}>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-white">Companies:</label>
          <button
            onClick={() => setCompanySearchOpen(!companySearchOpen)}
            className="px-3 py-1.5 text-sm rounded-md border-0 bg-white/90 hover:bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-white transition-colors min-w-[180px] text-left flex items-center justify-between"
          >
            <span className="truncate">
              {selectedCompanies.length === 0
                ? 'All Companies'
                : `${selectedCompanies.length} selected`}
            </span>
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {companySearchOpen && (
          <div className="absolute top-full mt-1 w-80 bg-white rounded-md shadow-xl z-50 max-h-96 overflow-hidden flex flex-col">
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search companies..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-secondary rounded-md focus:ring-2 focus:ring-accent focus:border-accent"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filteredCompanies.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500">No companies found</div>
              ) : (
                filteredCompanies.map(company => (
                  <label
                    key={company.id}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCompanies.includes(company.id)}
                      onChange={() => handleCompanyToggle(company.id)}
                      className="rounded border-secondary text-accent focus:ring-accent"
                    />
                    <span className="text-sm text-gray-900 flex items-center gap-2">
                      {company.name} ({company.ticker})
                      {company.isDemo && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-gray-200 text-gray-600 rounded">
                          DEMO
                        </span>
                      )}
                    </span>
                  </label>
                ))
              )}
            </div>
            {selectedCompanies.length > 0 && (
              <div className="p-2 border-t border-gray-200">
                <button
                  onClick={() => setSelectedCompanies([])}
                  className="w-full px-3 py-1.5 text-sm text-accent hover:bg-accent/10 rounded-md transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Signal Type Multi-Select */}
      <div className="relative" ref={signalTypeRef}>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-white">Signal Types:</label>
          <button
            onClick={() => setSignalTypeSearchOpen(!signalTypeSearchOpen)}
            className="px-3 py-1.5 text-sm rounded-md border-0 bg-white/90 hover:bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-white transition-colors min-w-[180px] text-left flex items-center justify-between"
          >
            <span className="truncate">
              {selectedSignalTypes.length === 0
                ? 'All Types'
                : `${selectedSignalTypes.length} selected`}
            </span>
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {signalTypeSearchOpen && (
          <div className="absolute top-full mt-1 w-80 bg-white rounded-md shadow-xl z-50 max-h-96 overflow-hidden flex flex-col">
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search signal types..."
                value={signalTypeSearch}
                onChange={(e) => setSignalTypeSearch(e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-secondary rounded-md focus:ring-2 focus:ring-accent focus:border-accent"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filteredSignalTypes.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500">No signal types found</div>
              ) : (
                filteredSignalTypes.map(signalType => (
                  <label
                    key={signalType}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSignalTypes.includes(signalType)}
                      onChange={() => handleSignalTypeToggle(signalType)}
                      className="rounded border-secondary text-accent focus:ring-accent"
                    />
                    <span className="text-sm text-gray-900">
                      {signalType.replace('_SIGNAL', '').replace(/_/g, ' ')}
                    </span>
                  </label>
                ))
              )}
            </div>
            {selectedSignalTypes.length > 0 && (
              <div className="p-2 border-t border-gray-200">
                <button
                  onClick={() => setSelectedSignalTypes([])}
                  className="w-full px-3 py-1.5 text-sm text-accent hover:bg-accent/10 rounded-md transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalFilters;
