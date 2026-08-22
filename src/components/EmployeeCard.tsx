import React from 'react';
import { Mail, Phone, Calendar } from 'lucide-react';
import type { Employee } from '../types';

interface EmployeeCardProps {
  employee: Employee;
  onClick: () => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="w-full max-w-[260px] h-[155px] bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-[#604058]/30 transition-all cursor-pointer relative flex flex-col justify-between group text-left"
    >
      {/* Top right status indicators */}
      <div className="absolute top-3.5 right-3.5 z-10">
        {employee.status === 'present' && (
          <div 
            className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white shadow-sm" 
            title="Present in office" 
          />
        )}
        {employee.status === 'absent' && (
          <div 
            className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white shadow-sm" 
            title="Absent" 
          />
        )}
        {employee.status === 'leave' && (
          <div 
            className="p-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 shadow-sm flex items-center justify-center" 
            title="On Leave"
          >
            <Calendar className="w-2.5 h-2.5" />
          </div>
        )}
      </div>

      {/* Main Info */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-[#604058]/10 border border-gray-100 text-[#604058] flex items-center justify-center font-bold text-base select-none shrink-0 overflow-hidden">
          {employee.avatar ? (
            <img src={employee.avatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            employee.firstName.substring(0, 1) + employee.lastName.substring(0, 1)
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 text-sm group-hover:text-[#604058] transition-colors leading-tight truncate">
            {employee.firstName} {employee.lastName}
          </h3>
          <p className="text-[10px] text-gray-400 font-mono mt-0.5">{employee.loginId}</p>
        </div>
      </div>

      {/* Basic Contact Info */}
      <div className="border-t border-gray-100 mt-3 pt-3 space-y-1 text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="truncate">{employee.email}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span>{employee.phone}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span>Joined: {employee.yearOfJoining}</span>
        </div>
      </div>
    </div>
  );
};
export default EmployeeCard;
