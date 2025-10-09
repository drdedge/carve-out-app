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
        console.log('[useData] BASE_URL:', baseUrl);
        console.log('[useData] import.meta.env:', import.meta.env);

        const dataUrls = [
          `${baseUrl}data/metadata.json`,
          `${baseUrl}data/signals_normalized.json`,
          `${baseUrl}data/index_summaries.json`,
          `${baseUrl}data/company_profiles.json`,
          `${baseUrl}data/company_financials.json`,
        ];

        console.log('[useData] Fetching data from URLs:', dataUrls);

        const [metadataRes, signalsRes, summariesRes, profilesRes, financialsRes] = await Promise.all([
          fetch(dataUrls[0]),
          fetch(dataUrls[1]),
          fetch(dataUrls[2]),
          fetch(dataUrls[3]),
          fetch(dataUrls[4]),
        ]);

        console.log('[useData] Response statuses:', {
          metadata: metadataRes.status,
          signals: signalsRes.status,
          summaries: summariesRes.status,
          profiles: profilesRes.status,
          financials: financialsRes.status,
        });

        if (!metadataRes.ok || !signalsRes.ok || !summariesRes.ok || !profilesRes.ok || !financialsRes.ok) {
          throw new Error('Failed to load data files');
        }

        const metadata: Metadata = await metadataRes.json();
        const signals: Signal[] = await signalsRes.json();
        const summaries: IndexSummaries = await summariesRes.json();
        const profiles: AllCompanyProfiles = await profilesRes.json();
        const financials: AllCompanyFinancials = await financialsRes.json();

        console.log('[useData] Successfully loaded all data');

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
        console.error('[useData] Error loading data:', error);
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
