import { useState, useEffect } from 'react';
import type { Metadata, Signal, IndexSummaries, AllCompanyProfiles, AllCompanyFinancials } from '../types';

interface DataState {
  metadata: Metadata | null;
  signals: Signal[];
  summaries: IndexSummaries | null;
  profiles: AllCompanyProfiles | null;
  financials: AllCompanyFinancials | null;
  loading: boolean;
  error: string | null;
}

export const useData = () => {
  const [state, setState] = useState<DataState>({
    metadata: null,
    signals: [],
    summaries: null,
    profiles: null,
    financials: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const baseUrl = import.meta.env.BASE_URL;
        const [metadataRes, signalsRes, summariesRes, profilesRes, financialsRes] = await Promise.all([
          fetch(`${baseUrl}data/metadata.json`),
          fetch(`${baseUrl}data/signals_normalized.json`),
          fetch(`${baseUrl}data/index_summaries.json`),
          fetch(`${baseUrl}data/company_profiles.json`),
          fetch(`${baseUrl}data/company_financials.json`),
        ]);

        if (!metadataRes.ok || !signalsRes.ok || !summariesRes.ok || !profilesRes.ok || !financialsRes.ok) {
          throw new Error('Failed to load data files');
        }

        const metadata: Metadata = await metadataRes.json();
        const signals: Signal[] = await signalsRes.json();
        const summaries: IndexSummaries = await summariesRes.json();
        const profiles: AllCompanyProfiles = await profilesRes.json();
        const financials: AllCompanyFinancials = await financialsRes.json();

        setState({
          metadata,
          signals,
          summaries,
          profiles,
          financials,
          loading: false,
          error: null,
        });
      } catch (error) {
        setState({
          metadata: null,
          signals: [],
          summaries: null,
          profiles: null,
          financials: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    };

    loadData();
  }, []);

  return state;
};
