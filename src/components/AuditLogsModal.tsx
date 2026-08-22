import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, RefreshCw, Filter, CheckCircle2, AlertCircle, Clock, Globe } from 'lucide-react';
import { verificationAPI, type AuditLogEntry } from '../api/client';

interface AuditLogsModalProps {
  onClose: () => void;
}

export const AuditLogsModal: React.FC<AuditLogsModalProps> = ({ onClose }) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('all');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await verificationAPI.getAuditLogs(100);
      setLogs(data);
    } catch (err) {
      console.warn('Failed to fetch audit logs from API:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = filterAction === 'all'
    ? logs
    : logs.filter(l => l.action.toLowerCase().includes(filterAction.toLowerCase()));

  const getActionBadge = (action: string) => {
    if (action.includes('SUCCESS') || action.includes('VERIFIED')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
          <CheckCircle2 className="w-3 h-3 text-green-600" />
          {action}
        </span>
      );
    }
    if (action.includes('FAILED')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
          <AlertCircle className="w-3 h-3 text-red-600" />
          {action}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-[#604058] border border-purple-200">
        <ShieldCheck className="w-3 h-3 text-[#604058]" />
        {action}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden border border-gray-200 animate-scaleIn text-left">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#604058] text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">Security & Authentication Audit Trail</h2>
              <p className="text-xs text-gray-500">Live backend verification logs and security events</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchLogs}
              disabled={isLoading}
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors flex items-center gap-1 text-xs font-semibold"
              title="Refresh Logs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="p-3 bg-white border-b border-gray-100 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-600">Filter Action:</span>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1 bg-white text-gray-700 outline-none focus:border-[#604058]"
            >
              <option value="all">All Events ({logs.length})</option>
              <option value="LOGIN">Login Events</option>
              <option value="OTP">OTP & Verification</option>
              <option value="PASSWORD">Password Changes</option>
              <option value="EMPLOYEE">Employee CRUD</option>
              <option value="CHECK">Attendance Check-ins</option>
              <option value="TIMEOFF">Time-off Events</option>
            </select>
          </div>
          <div className="text-gray-400 font-mono text-[11px]">
            Showing {filteredLogs.length} events
          </div>
        </div>

        {/* Logs Table */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-gray-400">
              <RefreshCw className="w-6 h-6 animate-spin text-[#604058]" />
              <span className="text-xs font-medium">Loading security logs...</span>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-xs font-medium">
              No audit logs match the current filter.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border border-gray-200 bg-white hover:border-purple-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {getActionBadge(log.action)}
                      <span className="font-bold text-gray-800">
                        {log.userRole?.toUpperCase() || 'SYSTEM'}
                      </span>
                      {log.userId && (
                        <span className="text-gray-400 font-mono text-[10px]">({log.userId})</span>
                      )}
                    </div>
                    <p className="text-gray-700 font-medium">{log.details}</p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-0.5 text-gray-400 text-[11px]">
                    <div className="flex items-center sm:justify-end gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono flex items-center sm:justify-end gap-1">
                      <Globe className="w-3 h-3" />
                      <span>{log.ipAddress || '127.0.0.1'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-900 text-white font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuditLogsModal;
