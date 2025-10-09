import { create } from 'zustand';
import type { Filters } from '../types';

interface FilterStore extends Filters {
  setSelectedIndexes: (indexes: string[]) => void;
  setSelectedCompanies: (companies: string[]) => void;
  setSelectedSignalTypes: (types: string[]) => void;
  setLookbackMonths: (months: number) => void;
  reset: () => void;
}

const defaultFilters: Filters = {
  selectedIndexes: ['DAX'], // Default to DAX
  selectedCompanies: [],
  selectedSignalTypes: [],
  lookbackMonths: 6,
};

export const useFilterStore = create<FilterStore>((set) => ({
  ...defaultFilters,
  setSelectedIndexes: (indexes) => set({ selectedIndexes: indexes }),
  setSelectedCompanies: (companies) => set({ selectedCompanies: companies }),
  setSelectedSignalTypes: (types) => set({ selectedSignalTypes: types }),
  setLookbackMonths: (months) => set({ lookbackMonths: months }),
  reset: () => set(defaultFilters),
}));
