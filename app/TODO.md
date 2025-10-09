# Carve-Out Signals Dashboard - TODO List

This document tracks outstanding tasks, technical debt, and enhancement ideas for the dashboard.

**Last Updated**: December 2024

---

## Recently Completed ✅

### Table Enhancements (December 2024)
- ✅ **Sortable table headers** - All tables (Historic, Current State, Company Deep Dive) now support column sorting
- ✅ **Red-to-green heatmap gradients** - Color coding based on signal intensity (green=low, yellow=medium, red=high)
- ✅ **20-row table limits with scroll** - Max height 600px with sticky headers for better UX
- ✅ **Table borders** - 2px gray borders around all table containers for definition
- ✅ **Background color update** - Dashboard background changed to #D0D0D0 light gray
- ✅ **Professional color scheme** - Applied primary (#3f4143), accent (#d0353b), secondary (#99a0a1) throughout
- ✅ **LinkedIn contact footer** - Added professional contact information

---

## High Priority

### Data Quality & Coverage

- [ ] **Resolve unmapped companies**
  - Currently 4 companies not mapped: Kingenta, PHIA
  - Update `company_mapping.json` with correct identifiers
  - Re-run data pipeline to include these signals
  - Location: `scripts/dashboard_prep/company_mapping.json`

- [ ] **Add real company profiles**
  - Current profiles are placeholder/dummy data
  - Need actual company descriptions, products/services
  - Scrape or manually curate from company websites
  - Script: `scripts/dashboard_prep/enrich_company_profiles.py`

- [ ] **Add real financial data**
  - Current financials are dummy/synthetic data
  - Integrate with financial data API (Bloomberg, Yahoo Finance, etc.)
  - Ensure quarterly revenue, EBITDA, CAPEX data
  - Script: `scripts/dashboard_prep/generate_dummy_financials.py` (rename/refactor)

- [ ] **Add real news and executive changes**
  - Currently using placeholder data
  - Integrate news API (NewsAPI, Google News, company press pages)
  - Scrape executive changes from LinkedIn or company announcements
  - Consider using web scraping from scripts/webscrapping/

### Critical Bugs

- [ ] **Fix data file paths in production**
  - Verify all `/data/*.json` paths work with GitHub Pages base path
  - Test in production environment after deployment
  - May need to adjust fetch URLs to use `${import.meta.env.BASE_URL}/data/`

---

## Medium Priority

### Feature Enhancements

- [ ] **Add export functionality**
  - Export filtered signals to CSV
  - Export charts/visualizations to PNG
  - Generate PDF reports for selected companies
  - Add export buttons to each page

- [ ] **Implement advanced search**
  - Full-text search across signal titles, summaries, evidence
  - Search by date range
  - Search by confidence threshold
  - Add search bar to Layout header

- [ ] **Add signal detail permalinks**
  - Generate shareable URLs for specific signals
  - Support URL params like `/historic?company=X&period=Y`
  - Add "Copy Link" button to SignalModal

- [ ] **Implement user preferences**
  - Save filter preferences to localStorage
  - Remember last viewed page/company
  - Save favorite companies for quick access
  - Add settings panel

- [ ] **Add comparison features**
  - Compare multiple companies side-by-side
  - Compare signal trends across indexes
  - Add "Compare" checkbox on company rows
  - Create new comparison view page

### UI/UX Improvements

- [ ] **Improve mobile responsiveness**
  - Tables overflow on small screens (need horizontal scroll indicators)
  - GlobalFilters need stacked layout for mobile
  - Company selector dropdown truncates on mobile
  - Test and optimize for tablet/phone viewports

- [ ] **Add loading skeletons**
  - Replace spinner with skeleton screens during data load
  - Show table/chart placeholders while filtering
  - Improves perceived performance

- [ ] **Enhance empty states**
  - Better messaging when no data matches filters
  - Suggest filter adjustments
  - Add illustrations or icons

- [ ] **Add tooltips to signal type badges**
  - Explain what each signal type means
  - Show on hover over badges in tables/modals
  - Create `SIGNAL_TYPE_DESCRIPTIONS` constant

- [ ] **Improve heatmap color scheme**
  - Consider colorblind-friendly palette
  - Add option to switch between color schemes
  - Test contrast ratios for accessibility

### Data Visualization

- [ ] **Add more chart types**
  - Scatter plot for confidence vs. count
  - Stacked bar chart for signal types over time
  - Bubble chart for company comparison
  - Network graph for related signals

- [ ] **Make charts interactive**
  - Click chart elements to filter data
  - Zoom/pan on time series charts
  - Download chart data as CSV

- [ ] **Add statistical insights**
  - Show trend arrows (up/down) on stat cards
  - Highlight anomalies (unusual signal spikes)
  - Add percentile rankings for companies

---

## Low Priority

### Performance Optimization

- [ ] **Implement route-based code splitting**
  - Use React.lazy() for page components
  - Reduce initial bundle size
  - Faster first page load

- [ ] **Add memoization to expensive computations**
  - Profile performance in Chrome DevTools
  - Identify slow filter/aggregation operations
  - Add React.memo to pure components

- [ ] **Optimize data file sizes**
  - Remove redundant fields from JSON files
  - Consider compression (gzip at CDN level)
  - Lazy load company profiles/financials on demand

- [ ] **Add service worker for offline support**
  - Cache data files for offline viewing
  - Progressive Web App (PWA) manifest
  - Add "Install App" prompt

### Developer Experience

- [ ] **Add comprehensive testing**
  - Unit tests for data transformations (useMemo logic)
  - Component tests with React Testing Library
  - E2E tests with Playwright/Cypress
  - Set up CI test pipeline

- [ ] **Improve TypeScript strictness**
  - Enable `strict: true` in tsconfig.json
  - Fix any implicit `any` types
  - Add stricter null checks

- [ ] **Add Storybook for component development**
  - Document components in isolation
  - Visual regression testing
  - Easier for designers to review

- [ ] **Set up automatic dependency updates**
  - Configure Dependabot or Renovate
  - Auto-merge patch updates
  - Weekly security audits

### Documentation

- [ ] **Add inline code comments**
  - Document complex filter logic
  - Explain data transformation steps
  - Add JSDoc comments to functions

- [ ] **Create user guide**
  - How to use each page
  - Explanation of signal types
  - FAQ section
  - Video walkthrough

- [ ] **Document data pipeline**
  - Step-by-step setup instructions
  - Troubleshooting guide
  - Data source documentation
  - API integration guides

### Accessibility (a11y)

- [ ] **Improve keyboard navigation**
  - Add focus indicators to all interactive elements
  - Support keyboard-only navigation through tables
  - Add skip-to-content link

- [ ] **Add ARIA labels**
  - Screen reader support for charts
  - Descriptive labels for icons
  - Semantic HTML structure

- [ ] **Improve color contrast**
  - Audit with WCAG 2.1 AA standards
  - Ensure text readable on backgrounds
  - Add high-contrast mode option

- [ ] **Add text alternatives**
  - Alt text for all icons/images
  - Data tables for chart visualizations
  - Screen reader announcements for dynamic content

---

## Technical Debt

### Code Quality

- [ ] **Refactor component files**
  - `CompanyDeepDive.tsx` is 584 lines (split into smaller components)
  - `CurrentState.tsx` and `HistoricOverview.tsx` have duplicate logic (create shared hooks)
  - Extract heatmap/matrix logic into reusable components

- [ ] **Consolidate duplicate filter logic**
  - Both Historic and Current pages filter signals similarly
  - Create `useFilteredSignals` custom hook
  - Share across pages

- [ ] **Create shared table component**
  - All pages use similar table structures
  - Build `<DataTable>` with sorting, filtering, pagination
  - Reduce code duplication

- [ ] **Standardize color usage**
  - Move all color constants to `styles/theme.ts`
  - Use semantic color names (e.g., `colors.signal.high`)
  - Remove hardcoded Tailwind classes where possible

### Data Pipeline

- [ ] **Automate data updates**
  - Schedule daily/weekly pipeline runs
  - Set up cron job or GitHub Actions schedule
  - Monitor for failures and alert

- [ ] **Add data validation tests**
  - Schema validation for JSON files
  - Required field checks
  - Data range validations (confidence 0-1, valid dates)

- [ ] **Improve error handling**
  - Better error messages in pipeline scripts
  - Rollback on partial failures
  - Log all processing steps

- [ ] **Version control data files**
  - Track changes to generated JSON files
  - Add changelog for data updates
  - Keep historical snapshots

### Configuration

- [ ] **Externalize configuration**
  - Move hardcoded values to config file
  - Environment-specific configs (dev/prod)
  - Make lookback periods, colors, limits configurable

- [ ] **Add feature flags**
  - Enable/disable experimental features
  - A/B testing different visualizations
  - Gradual rollout of new features

---

## Enhancement Ideas (Future)

### Advanced Analytics

- [ ] **Add predictive analytics**
  - Machine learning model to predict carve-out likelihood
  - Probability scores for each company
  - Show confidence intervals

- [ ] **Sentiment analysis on signals**
  - NLP on signal summaries and evidence
  - Positive/negative/neutral sentiment scores
  - Track sentiment trends over time

- [ ] **Anomaly detection**
  - Flag unusual signal patterns
  - Alert on signal spikes
  - Identify companies with sudden changes

- [ ] **Correlation analysis**
  - Find relationships between signal types
  - Identify leading indicators
  - Show which signals predict others

### Collaboration Features

- [ ] **Add user accounts**
  - Login/authentication
  - Personalized dashboards
  - Role-based access control

- [ ] **Implement watchlists**
  - Users can save companies to watch
  - Email/SMS alerts on new signals
  - Custom notification preferences

- [ ] **Add commenting/annotations**
  - Team members can discuss signals
  - Add notes to companies
  - Tag colleagues

- [ ] **Share reports**
  - Generate shareable dashboard links
  - Email reports to stakeholders
  - Scheduled report delivery

### Data Expansion

- [ ] **Add more indexes**
  - FTSE 100 (UK)
  - CAC 40 (France)
  - S&P 500 (USA)
  - Russell 2000 (USA small-cap)

- [ ] **Add deal data**
  - Track completed carve-outs
  - Show deal multiples and valuations
  - Link signals to actual outcomes

- [ ] **Add competitor analysis**
  - Compare against industry peers
  - Benchmark signal intensity
  - Identify sector trends

- [ ] **Add macroeconomic context**
  - Overlay economic indicators
  - Show correlation with market conditions
  - Industry-specific metrics

### Integration

- [ ] **CRM integration**
  - Sync with Salesforce, HubSpot
  - Push companies to deal pipeline
  - Track engagement

- [ ] **API for programmatic access**
  - RESTful API for signal data
  - Webhooks for new signals
  - Rate limiting and authentication

- [ ] **Slack/Teams integration**
  - Post signal alerts to channels
  - Bot commands to query data
  - Daily/weekly digest messages

- [ ] **Excel/Google Sheets plugin**
  - Pull data into spreadsheets
  - Real-time data refresh
  - Custom formulas for analysis

---

## Completed ✓

- [x] Create basic dashboard structure
- [x] Implement three main views (Historic, Current, Company Deep Dive)
- [x] Add GlobalFilters component with search
- [x] Create SignalModal for detailed views
- [x] Build data pipeline (consolidate, normalize, enrich)
- [x] Set up GitHub Actions deployment
- [x] Add Recharts visualizations
- [x] Implement Zustand filter store
- [x] Style with TailwindCSS professional theme
- [x] Add full-width layout
- [x] Create company profiles structure
- [x] Create financials structure with charts
- [x] Add news and executive changes tabs
- [x] Show ALL companies in tables (not just those with signals)
- [x] Add click navigation from company names to deep dive
- [x] Add hover tooltips on heatmap/matrix cells

---

**Document Version**: 1.0
**Last Updated**: 2025-10-07
**Maintained By**: Development Team

## Notes

- Prioritization can shift based on stakeholder feedback
- High priority items should be addressed within 1-2 sprints
- Medium priority items are nice-to-haves for next quarter
- Low priority items are long-term improvements
- Enhancement ideas require design/planning before implementation
