import type { Signal } from '../types';

interface SignalTooltipProps {
  signals: Signal[];
  companyName?: string;
  period?: string;
}

const SignalTooltip = ({ signals, companyName, period }: SignalTooltipProps) => {
  if (signals.length === 0) {
    return (
      <div className="bg-white px-3 py-2 rounded-md shadow-lg border border-gray-200">
        <p className="text-sm text-gray-600">No signals</p>
      </div>
    );
  }

  // Group signals by type
  const signalsByType = signals.reduce((acc, signal) => {
    const type = signal.signalType;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(signal);
    return acc;
  }, {} as Record<string, Signal[]>);

  return (
    <div className="bg-white px-3 py-2 rounded-md shadow-lg border border-gray-200 max-w-xs">
      {/* Header */}
      {(companyName || period) && (
        <div className="mb-2 pb-2 border-b border-gray-200">
          {companyName && (
            <p className="text-sm font-semibold text-gray-900">{companyName}</p>
          )}
          {period && (
            <p className="text-xs text-gray-600">{period}</p>
          )}
        </div>
      )}

      {/* Total */}
      <div className="mb-2">
        <p className="text-xs font-medium text-gray-700">
          Total Signals: <span className="font-bold">{signals.length}</span>
        </p>
      </div>

      {/* Signal Type Breakdown */}
      <div className="space-y-1">
        {Object.entries(signalsByType)
          .sort(([, a], [, b]) => b.length - a.length)
          .map(([type, typeSignals]) => (
            <div key={type} className="flex items-center justify-between text-xs">
              <span className="text-gray-700 truncate flex-1">
                {type.replace('_SIGNAL', '').replace(/_/g, ' ')}
              </span>
              <span className="font-semibold text-gray-900 ml-2">
                {typeSignals.length}
              </span>
            </div>
          ))}
      </div>

      {/* Average Confidence */}
      <div className="mt-2 pt-2 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          Avg Confidence:{' '}
          <span className="font-semibold">
            {(signals.reduce((sum, s) => sum + s.confidence, 0) / signals.length * 100).toFixed(0)}%
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignalTooltip;
