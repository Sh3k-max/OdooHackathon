import React from 'react';
import { Calendar, ClipboardList } from 'lucide-react';
import type { AttendanceRecord } from '../types';


interface AttendanceTabProps {
  logs: AttendanceRecord[];
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({ logs }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4 text-left">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
        <ClipboardList className="w-5 h-5 text-[#604058]" />
        <h2 className="font-bold text-gray-900 text-sm tracking-tight">Attendance Log Book</h2>
      </div>

      {logs.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-gray-200 rounded-lg text-gray-400 text-xs">
          No attendance logs recorded yet. Use the Check In / Check Out systray to log attendance.
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Check In</th>
                <th className="px-4 py-2.5">Check Out</th>
                <th className="px-4 py-2.5 text-right">Working Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-gray-800 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>{log.date}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{log.employeeName}</td>
                  <td className="px-4 py-3 text-gray-600 flex-1">{log.checkIn}</td>
                  <td className="px-4 py-3 text-gray-600">{log.checkOut || '--'}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#604058]">{log.workingHours || 'Active'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
export default AttendanceTab;
