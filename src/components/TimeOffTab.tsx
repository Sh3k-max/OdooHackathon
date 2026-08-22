import React, { useState } from 'react';
import { Calendar, Plane, Send, CheckCircle } from 'lucide-react';
import type { TimeOffRequest } from '../types';


interface TimeOffTabProps {
  requests: TimeOffRequest[];
  currentEmployee: { role: 'hr' | 'employee'; id: string; name: string };
  onApplyTimeOff: (request: TimeOffRequest) => void;
  onApproveRequest?: (id: string, status: 'approved' | 'rejected') => void;
}

export const TimeOffTab: React.FC<TimeOffTabProps> = ({
  requests,
  currentEmployee,
  onApplyTimeOff,
  onApproveRequest,
}) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) {
      alert('Please fill in all time-off request fields.');
      return;
    }

    const newRequest: TimeOffRequest = {
      id: 'to_' + Date.now(),
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      startDate: startDate,
      endDate: endDate,
      reason: reason.trim(),
      status: 'pending',
    };

    onApplyTimeOff(newRequest);
    setSuccess(true);
    setStartDate('');
    setEndDate('');
    setReason('');
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className="w-full grid md:grid-cols-12 gap-8 text-left">
      {/* Left: Request Form */}
      <div className="md:col-span-5 bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Plane className="w-5 h-5 text-[#604058]" />
          <h2 className="font-bold text-gray-900 text-sm tracking-tight">Request Time Off</h2>
        </div>

        {success && (
          <div className="p-3 bg-green-50 border border-green-100 rounded-lg flex items-center gap-2 text-xs text-green-800">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>Leave request submitted successfully!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                required
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Reason / Remarks
            </label>
            <textarea
              required
              rows={3}
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700 resize-none"
              placeholder="e.g. Annual leave or family medical event"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            SUBMIT REQUEST
          </button>
        </form>
      </div>

      {/* Right: Time Off Requests List */}
      <div className="md:col-span-7 bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Calendar className="w-5 h-5 text-[#604058]" />
          <h2 className="font-bold text-gray-900 text-sm tracking-tight">Time Off Registry</h2>
        </div>

        {requests.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-gray-200 rounded-lg text-gray-400 text-xs">
            No leave requests found.
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg overflow-hidden max-h-[350px] overflow-y-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
                <tr>
                  <th className="px-3 py-2.5">Employee</th>
                  <th className="px-3 py-2.5">Dates</th>
                  <th className="px-3 py-2.5">Reason</th>
                  <th className="px-3 py-2.5">Status</th>
                  {currentEmployee.role === 'hr' && <th className="px-3 py-2.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50/50">
                    <td className="px-3 py-3 font-semibold text-gray-800">{req.employeeName}</td>
                    <td className="px-3 py-3 text-gray-600 font-mono text-[10px]">
                      {req.startDate} to {req.endDate}
                    </td>
                    <td className="px-3 py-3 text-gray-500 max-w-[150px] truncate" title={req.reason}>
                      {req.reason}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : req.status === 'rejected'
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    {currentEmployee.role === 'hr' && (
                      <td className="px-3 py-3 text-right">
                        {req.status === 'pending' ? (
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => onApproveRequest && onApproveRequest(req.id, 'approved')}
                              className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px]"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => onApproveRequest && onApproveRequest(req.id, 'rejected')}
                              className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px]"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-[10px]">Settled</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default TimeOffTab;
