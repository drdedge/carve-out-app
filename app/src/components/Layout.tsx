import { Outlet, NavLink } from 'react-router-dom';
import GlobalFilters from './GlobalFilters';
import type { Metadata } from '../types';

interface LayoutProps {
  metadata: Metadata;
}

const Layout = ({ metadata }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#D0D0D0' }}>
      {/* Professional Banner - Sticky to top */}
      <header className="sticky top-0 bg-primary shadow-lg w-full z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          {/* Title Banner with Filters */}
          <div className="py-4 border-b border-secondary/30">
            <div className="flex items-center justify-between gap-6">
              {/* Left: Title and Info */}
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-white">PE Carve Out Signals</h1>
                <p className="text-sm text-secondary">
                  {metadata.companies.length} companies • {metadata.periods.length} periods • Professional Intelligence Platform
                </p>
              </div>

              {/* Right: Global Filters */}
              <div className="flex-1 max-w-4xl">
                <GlobalFilters metadata={metadata} />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1 -mb-px">
            <NavLink
              to="/historic"
              className={({ isActive }) =>
                `px-6 py-3 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? 'border-accent text-white bg-accent/20'
                    : 'border-transparent text-white/70 hover:text-white hover:bg-white/10'
                }`
              }
            >
              Historic Overview
            </NavLink>
            <NavLink
              to="/current"
              className={({ isActive }) =>
                `px-6 py-3 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? 'border-accent text-white bg-accent/20'
                    : 'border-transparent text-white/70 hover:text-white hover:bg-white/10'
                }`
              }
            >
              Current State
            </NavLink>
            <NavLink
              to="/company"
              className={({ isActive }) =>
                `px-6 py-3 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? 'border-accent text-white bg-accent/20'
                    : 'border-transparent text-white/70 hover:text-white hover:bg-white/10'
                }`
              }
            >
              Company Deep Dive
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-300 p-6">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 w-full">
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500 mb-2">
            PE Carve Out Signals • Data-Driven Corporate Strategy Intelligence
          </p>
          <div className="flex items-center justify-center gap-2 text-sm">
            <span className="text-gray-500">Contact:</span>
            <a
              href="https://www.linkedin.com/in/davidedgeley/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-primary hover:text-accent transition-colors duration-200"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              David Edgeley
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
