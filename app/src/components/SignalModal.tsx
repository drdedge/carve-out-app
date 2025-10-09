import { useEffect } from 'react';
import type { Signal } from '../types';

interface SignalModalProps {
  signals: Signal[];
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

const SignalModal = ({ signals, isOpen, onClose, title }: SignalModalProps) => {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-primary to-accent">
            <h3 className="text-xl font-semibold text-white">
              {title || `Signal Details (${signals.length})`}
            </h3>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors p-1 rounded-full hover:bg-white/10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {signals.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No signals available
              </div>
            ) : (
              <div className="space-y-6">
                {signals.map((signal) => (
                  <div key={signal.id} className="bg-gray-50 rounded-lg p-5 border border-gray-200 hover:border-accent transition-colors">
                    {/* Signal Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent/10 text-accent">
                            {signal.signalType.replace('_SIGNAL', '').replace(/_/g, ' ')}
                          </span>
                          <span className="text-sm text-gray-600">
                            {signal.periodDisplay}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-xs font-medium rounded ${
                              signal.confidence >= 0.7
                                ? 'bg-green-100 text-green-800'
                                : signal.confidence >= 0.5
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            Confidence: {(signal.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                        <h4 className="text-base font-semibold text-gray-900 mb-1">
                          {signal.title}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {signal.companyName} ({signal.ticker}) • {signal.sourceType}
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    {signal.summary && (
                      <div className="mb-3">
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">Summary</h5>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {signal.summary}
                        </p>
                      </div>
                    )}

                    {/* Evidence */}
                    {signal.evidenceExcerpt && (
                      <div className="mb-3">
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">Evidence</h5>
                        <div className="bg-white p-3 rounded border border-gray-200">
                          <p className="text-sm text-gray-600 italic leading-relaxed">
                            "{signal.evidenceExcerpt}"
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Source Info */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 pt-2 border-t border-gray-200">
                      <span>Source: {signal.sourceFile}</span>
                      {signal.rawEventTime && (
                        <span>Event Time: {signal.rawEventTime}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90 transition-colors font-medium text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignalModal;
