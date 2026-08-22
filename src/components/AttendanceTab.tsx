import React, { useState } from 'react';
import { ClipboardList, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AttendanceRecord, Employee, TimeOffRequest } from '../types';
import { MONTH_NAMES, getBusinessDaysInMonth, getCalendarDaysInMonth } from '../utils/storage';

interface AttendanceTabProps {
  logs: AttendanceRecord[];
  employees: Employee[];
  timeOffRequests: TimeOffRequest[];
  viewerRole: 'hr' | 'employee';
  currentSessionId: string;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({
  logs,
  employees,
  timeOffRequests,
  viewerRole,
  currentSessionId,
}) => {
  const isHR = viewerRole === 'hr';

  // Admin states
  const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceViewMode, setAttendanceViewMode] = useState<'day' | 'week'>('day');

  // Employee states
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());
  const [filterMonth, setFilterMonth] = useState<number>(new Date().getMonth());

  // Date changers
  const changeDate = (amount: number) => {
    const d = new Date(filterDate);
    d.setDate(d.getDate() + amount);
    setFilterDate(d.toISOString().split('T')[0]);
  };

  const changeMonth = (amount: number) => {
    let newMonth = filterMonth + amount;
    let newYear = filterYear;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    setFilterMonth(newMonth);
    setFilterYear(newYear);
  };

  // Helper to get active day name (e.g. "Day 22")
  const getActiveDayName = (dateStr: string): string => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Day';
    return `Day ${d.getDate()}`;
  };

  // Helper formatting dates for Admin display (e.g. "22, October 2025")
  const formatAdminDate = (dateStr: string): string => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const monthName = MONTH_NAMES[d.getMonth()];
    return `${d.getDate()}, ${monthName} ${d.getFullYear()}`;
  };

  // Helper to get week number of the year
  const getWeekNumber = (dateStr: string): number => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 1;
    const startOfYear = new Date(d.getFullYear(), 0, 1);
    const pastDaysOfYear = (d.getTime() - startOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
  };

  // Get 7 dates representing the week of the selected date (Mon to Sun)
  const getWeekDays = (dateStr: string): Date[] => {
    const current = new Date(dateStr);
    const day = current.getDay();
    const diff = current.getDate() - day + (day === 0 ? -6 : 1); // Adjust to start on Monday
    const monday = new Date(current.setDate(diff));
    const days = [];
    for (let i = 0; i < 7; i++) {
      const next = new Date(monday);
      next.setDate(monday.getDate() + i);
      days.push(next);
    }
    return days;
  };

  // Helper calculating worked & extra hours minus Break Time
  const calculateTimes = (log: AttendanceRecord, emp: Employee) => {
    if (!log.checkOut) {
      return { workStr: 'Active', extraStr: '0h 0m' };
    }
    try {
      const start = new Date(`${log.date} ${log.checkIn}`);
      const end = new Date(`${log.date} ${log.checkOut}`);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { workStr: log.workingHours || '--', extraStr: '0h 0m' };
      }
      
      const diffMs = end.getTime() - start.getTime();
      const elapsedMins = Math.floor(diffMs / 60000);
      const breakMins = (emp.salaryInfo?.breakTime || 1) * 60;
      const netMins = Math.max(0, elapsedMins - breakMins);
      
      const workHrs = Math.floor(netMins / 60);
      const workMins = netMins % 60;

      // Standard Shift calculation: workingHours / workingDays (e.g. 40 / 5 = 8 hours per day)
      const shiftHours = (emp.salaryInfo?.workingHours || 40) / (emp.salaryInfo?.workingDays || 5);
      const shiftMins = shiftHours * 60;
      
      const extraMins = Math.max(0, netMins - shiftMins);
      const extHrs = Math.floor(extraMins / 60);
      const extMins = extraMins % 60;

      return {
        workStr: `${workHrs.toString().padStart(2, '0')}:${workMins.toString().padStart(2, '0')}`,
        extraStr: `${extHrs.toString().padStart(2, '0')}:${extMins.toString().padStart(2, '0')}`
      };
    } catch {
      return { workStr: log.workingHours || '--', extraStr: '0h 0m' };
    }
  };

  // Helper to determine status and colors for table logs
  const getLogStatus = (log: AttendanceRecord | undefined, emp: Employee, hasApprovedLeave: boolean) => {
    if (!log) {
      return hasApprovedLeave 
        ? { label: 'Leave', color: 'text-blue-600 bg-blue-50/50 border border-blue-200 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' } 
        : { label: 'Absent', color: 'text-red-500 bg-red-50/50 border border-red-200 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' };
    }
    if (!log.checkOut) {
      return { label: 'Active', color: 'text-emerald-600 bg-emerald-50/50 border border-emerald-200 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none animate-pulse' };
    }
    try {
      const start = new Date(`${log.date} ${log.checkIn}`);
      const end = new Date(`${log.date} ${log.checkOut}`);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { label: 'Present', color: 'text-emerald-700 bg-emerald-50 border border-emerald-250 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' };
      }
      const diffMs = end.getTime() - start.getTime();
      const elapsedMins = Math.floor(diffMs / 60000);
      const breakMins = (emp.salaryInfo?.breakTime || 1) * 60;
      const netMins = Math.max(0, elapsedMins - breakMins);
      
      // If worked less than 5 hours (300 mins), flag as Half-day status
      if (netMins > 0 && netMins < 300) {
        return { label: 'Half-day', color: 'text-amber-700 bg-amber-50/50 border border-amber-250 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' };
      }
      return { label: 'Present', color: 'text-emerald-700 bg-emerald-50 border border-emerald-250 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' };
    } catch {
      return { label: 'Present', color: 'text-emerald-700 bg-emerald-50 border border-emerald-250 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase select-none' };
    }
  };

  // Helper calculating net present days score (counting 0.5 for Half-days)
  const getNetPresentDaysScore = (logsList: AttendanceRecord[], emp: Employee) => {
    let score = 0;
    logsList.forEach(log => {
      if (log.checkOut) {
        try {
          const start = new Date(`${log.date} ${log.checkIn}`);
          const end = new Date(`${log.date} ${log.checkOut}`);
          if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            const diffMs = end.getTime() - start.getTime();
            const elapsedMins = Math.floor(diffMs / 60000);
            const breakMins = (emp.salaryInfo?.breakTime || 1) * 60;
            const netMins = Math.max(0, elapsedMins - breakMins);
            if (netMins > 0 && netMins < 300) {
              score += 0.5; // Half-day counts as half a day
              return;
            }
          }
        } catch {}
      }
      score += 1; // Standard full present day
    });
    return score;
  };

  // ---------------------------------
  // ADMIN VIEW CALCULATIONS
  // ---------------------------------
  const filteredEmployees = employees.filter(emp =>
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ---------------------------------
  // EMPLOYEE VIEW CALCULATIONS
  // ---------------------------------
  const currentEmployee = employees.find(emp => emp.id === currentSessionId || emp.loginId === currentSessionId) || employees[0];
  const calendarDays = getCalendarDaysInMonth(filterYear, filterMonth);

  const employeeLogsForMonth = logs.filter(log => {
    const logDate = new Date(log.date);
    return log.employeeId === currentSessionId &&
      logDate.getFullYear() === filterYear &&
      logDate.getMonth() === filterMonth;
  });
  
  // Use dynamic score counter
  const daysPresentCount = getNetPresentDaysScore(employeeLogsForMonth, currentEmployee);

  const approvedLeaves = timeOffRequests.filter(req => {
    if (req.employeeId !== currentSessionId || req.status !== 'approved') return false;
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    return (start.getFullYear() === filterYear && start.getMonth() === filterMonth) ||
      (end.getFullYear() === filterYear && end.getMonth() === filterMonth);
  });

  let leaveDaysCount = 0;
  approvedLeaves.forEach(req => {
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    const temp = new Date(start);
    while (temp <= end) {
      if (temp.getFullYear() === filterYear && temp.getMonth() === filterMonth) {
        const day = temp.getDay();
        if (day !== 0 && day !== 6) { // Weekdays only
          leaveDaysCount++;
        }
      }
      temp.setDate(temp.getDate() + 1);
    }
  });

  const totalWorkingDaysCount = getBusinessDaysInMonth(filterYear, filterMonth);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-6 text-left">
      
      {/* Title & Searchbar (Same Line for Admin) */}
      <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-gray-100 gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-[#604058]" />
          <h2 className="font-extrabold text-gray-900 text-base tracking-tight">Attendance</h2>
        </div>
        {isHR && (
          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="Searchbar"
              className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#604058]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. ADMIN VIEW */}
      {/* ======================================================== */}
      {isHR && (
        <div className="space-y-4 animate-fadeIn">
          
          {/* Filters Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg p-1 shadow-sm shrink-0">
              <button
                onClick={() => {
                  if (attendanceViewMode === 'day') {
                    changeDate(-1);
                  } else {
                    changeDate(-7);
                  }
                }}
                className="w-7 h-7 flex items-center justify-center bg-[#604058]/5 hover:bg-[#604058]/10 text-[#604058] border border-[#604058]/10 rounded transition-colors"
                title={attendanceViewMode === 'day' ? 'Previous Day' : 'Previous Week'}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (attendanceViewMode === 'day') {
                    changeDate(1);
                  } else {
                    changeDate(7);
                  }
                }}
                className="w-7 h-7 flex items-center justify-center bg-[#604058]/5 hover:bg-[#604058]/10 text-[#604058] border border-[#604058]/10 rounded transition-colors"
                title={attendanceViewMode === 'day' ? 'Next Day' : 'Next Week'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              
              <input 
                type="date" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-transparent text-xs font-bold text-gray-750 px-2 py-0.5 border-none outline-none focus:ring-0 cursor-pointer"
              />

              <div className="border-l border-gray-300 h-4 mx-1" />

              <div className="bg-white border border-gray-200 rounded px-2.5 py-0.5 text-xs font-bold text-gray-700 select-none shadow-sm font-mono">
                {attendanceViewMode === 'day' ? getActiveDayName(filterDate) : `Week ${getWeekNumber(filterDate)}`}
              </div>
            </div>

            {/* Day / Week switch toggle */}
            <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg p-0.5 shrink-0">
              <button
                onClick={() => setAttendanceViewMode('day')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  attendanceViewMode === 'day'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Day
              </button>
              <button
                onClick={() => setAttendanceViewMode('week')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  attendanceViewMode === 'week'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Week
              </button>
            </div>
          </div>

          {attendanceViewMode === 'day' ? (
            /* A. DAILY SPREADSHEET TABLE GRID */
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-xs text-left border-collapse border border-gray-200">
                <thead className="bg-slate-50 text-gray-500 font-bold border-b border-gray-200">
                  <tr>
                    <th colSpan={5} className="px-4 py-2.5 text-center text-xs font-bold text-gray-700 border-r border-b border-gray-200 font-mono">
                      {formatAdminDate(filterDate)}
                    </th>
                  </tr>
                  <tr>
                    <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Emp</th>
                    <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Check In</th>
                    <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Check Out</th>
                    <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Work Hours</th>
                    <th className="px-4 py-2.5 border-b border-gray-200 bg-slate-50">Status</th>
                  </tr>
                </thead>
                <tbody className="font-semibold bg-white">
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400 font-medium border-b border-gray-200 bg-white">
                        No employees match search.
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((emp) => {
                      const dayLog = logs.find(log => log.employeeId === emp.id && log.date === filterDate);
                      const times = dayLog ? calculateTimes(dayLog, emp) : { workStr: '--', extraStr: '--' };

                      const hasApprovedLeave = timeOffRequests.some(req => {
                        if (req.employeeId !== emp.id || req.status !== 'approved') return false;
                        const s = new Date(req.startDate);
                        const e = new Date(req.endDate);
                        const activeD = new Date(filterDate);
                        return activeD >= s && activeD <= e;
                      });
                      const status = getLogStatus(dayLog, emp, hasApprovedLeave);

                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/50 bg-white transition-colors">
                          <td className="px-4 py-3 border-r border-b border-gray-200 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#604058]/10 text-[#604058] flex items-center justify-center font-bold text-[10px] overflow-hidden shrink-0">
                              {emp.avatar ? (
                                <img src={emp.avatar} alt="Profile" className="w-full h-full object-cover" />
                              ) : (
                                <span>{emp.firstName.substring(0, 1) + emp.lastName.substring(0, 1)}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-gray-900 text-[12px] truncate">{emp.firstName} {emp.lastName}</div>
                              <div className="text-[10px] text-gray-450 font-mono leading-none">{emp.loginId}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 border-r border-b border-gray-200 text-gray-750 font-mono">
                            {dayLog ? dayLog.checkIn.replace(/ AM| PM/g, '').substring(0, 5) : <span className="text-gray-400 font-sans font-medium">--</span>}
                          </td>
                          <td className="px-4 py-3.5 border-r border-b border-gray-200 text-gray-750 font-mono">
                            {dayLog ? (dayLog.checkOut ? dayLog.checkOut.replace(/ AM| PM/g, '').substring(0, 5) : <span className="text-emerald-600 font-sans font-bold">Active</span>) : '--'}
                          </td>
                          <td className="px-4 py-3.5 border-r border-b border-gray-200 text-gray-900 font-mono font-bold">
                            {times.workStr}
                          </td>
                          <td className="px-4 py-3.5 border-b border-gray-200 text-center">
                            <span className={status.color}>{status.label}</span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* B. WEEKLY SPREADSHEET TIMELINE GRID */
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-gray-200 min-w-[800px]">
                <thead className="bg-slate-50 text-gray-500 font-bold border-b border-gray-200">
                  <tr>
                    <th colSpan={8} className="px-4 py-2.5 text-center text-xs font-bold text-gray-750 border-r border-b border-gray-200 font-mono bg-slate-50">
                      Timeline: {getWeekDays(filterDate)[0].toLocaleDateString('en-GB')} to {getWeekDays(filterDate)[6].toLocaleDateString('en-GB')}
                    </th>
                  </tr>
                  <tr>
                    <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Employee</th>
                    {getWeekDays(filterDate).map((dayDate, idx) => (
                      <th key={idx} className="px-3 py-2.5 border-r border-b border-gray-200 bg-slate-50 text-center font-mono">
                        {dayDate.toLocaleDateString('en-US', { weekday: 'short' })}<br/>
                        <span className="text-[10px] text-gray-400 font-normal">{dayDate.getDate()}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-semibold bg-white">
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-gray-400 font-medium bg-white">
                        No employees match search query.
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((emp) => {
                      const weekDays = getWeekDays(filterDate);

                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/50 bg-white transition-colors">
                          <td className="px-4 py-3 border-r border-b border-gray-200 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#604058]/10 text-[#604058] flex items-center justify-center font-bold text-[10px] overflow-hidden shrink-0">
                              {emp.avatar ? (
                                <img src={emp.avatar} alt="Profile" className="w-full h-full object-cover" />
                              ) : (
                                <span>{emp.firstName.substring(0, 1) + emp.lastName.substring(0, 1)}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-gray-900 text-[12px] truncate">{emp.firstName} {emp.lastName}</div>
                              <div className="text-[10px] text-gray-450 font-mono leading-none">{emp.loginId}</div>
                            </div>
                          </td>
                          {weekDays.map((dayDate, idx) => {
                            const localDateStr = dayDate.toLocaleDateString('en-CA');
                            const dayLog = logs.find(log => log.employeeId === emp.id && log.date === localDateStr);
                            
                            const hasApprovedLeave = timeOffRequests.some(req => {
                              if (req.employeeId !== emp.id || req.status !== 'approved') return false;
                              const s = new Date(req.startDate);
                              const e = new Date(req.endDate);
                              return dayDate >= s && dayDate <= e;
                            });

                            const status = getLogStatus(dayLog, emp, hasApprovedLeave);

                            return (
                              <td key={idx} className="px-3 py-3.5 border-r border-b border-gray-200 text-center font-mono align-middle">
                                <span className={status.color}>{status.label}</span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* 2. EMPLOYEE VIEW */}
      {/* ======================================================== */}
      {!isHR && (
        <div className="space-y-4 animate-fadeIn">
          
          {/* Month Navigation & Summary KPIs Toolbar (Same Line) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3">
            
            {/* Left: Navigation Controls */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg p-1 shrink-0 shadow-sm">
              <button
                onClick={() => changeMonth(-1)}
                className="w-7 h-7 flex items-center justify-center bg-[#604058]/5 hover:bg-[#604058]/10 text-[#604058] border border-[#604058]/10 rounded transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="w-7 h-7 flex items-center justify-center bg-[#604058]/5 hover:bg-[#604058]/10 text-[#604058] border border-[#604058]/10 rounded transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              
              <select
                className="bg-transparent text-xs font-bold text-gray-700 px-2 py-0.5 border-none outline-none focus:ring-0 cursor-pointer"
                value={filterMonth}
                onChange={(e) => setFilterMonth(Number(e.target.value))}
              >
                {MONTH_NAMES.map((name, index) => (
                  <option key={index} value={index}>{name.substring(0, 3)} v</option>
                ))}
              </select>

              <select
                className="bg-transparent text-xs font-bold text-gray-700 px-2 py-0.5 border-none outline-none focus:ring-0 cursor-pointer"
                value={filterYear}
                onChange={(e) => setFilterYear(Number(e.target.value))}
              >
                {[2024, 2025, 2026, 2027].map(yr => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>

            {/* Right: Summary KPIs (Same Line) */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-slate-50 border border-gray-200 rounded-lg px-3 py-1.5 flex items-center gap-2 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-gray-400">Count of days present</span>
                <span className="text-xs font-extrabold text-gray-800 font-mono">{daysPresentCount}</span>
              </div>

              <div className="bg-slate-50 border border-gray-200 rounded-lg px-3 py-1.5 flex items-center gap-2 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-gray-400">Leaves count</span>
                <span className="text-xs font-extrabold text-gray-800 font-mono">{leaveDaysCount}</span>
              </div>

              <div className="bg-slate-50 border border-gray-200 rounded-lg px-3 py-1.5 flex items-center gap-2 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-gray-400">Total working days</span>
                <span className="text-xs font-extrabold text-gray-800 font-mono">{totalWorkingDaysCount}</span>
              </div>
            </div>

          </div>

          {/* Calendar List Table */}
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left border-collapse border border-gray-200">
              <thead className="bg-slate-50 text-gray-500 font-bold border-b border-gray-200">
                {/* Active Date centered header row */}
                <tr>
                  <th colSpan={5} className="px-4 py-2.5 text-center text-xs font-bold text-gray-700 border-r border-b border-gray-200 font-mono">
                    {MONTH_NAMES[filterMonth]} {filterYear}
                  </th>
                </tr>
                <tr>
                  <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Date</th>
                  <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Check In</th>
                  <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Check Out</th>
                  <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Work Hours</th>
                  <th className="px-4 py-2.5 border-b border-gray-200 bg-slate-50">Status</th>
                </tr>
              </thead>
              <tbody className="font-semibold bg-white">
                {calendarDays.map((dateObj, idx) => {
                  const day = dateObj.getDay();
                  const isWeekend = day === 0 || day === 6;
                  
                  const localDateStr = dateObj.toLocaleDateString('en-CA'); // YYYY-MM-DD format safely
                  const dayLog = employeeLogsForMonth.find(log => log.date === localDateStr);
                  const times = dayLog ? calculateTimes(dayLog, currentEmployee) : { workStr: '--', extraStr: '--' };

                  // Find if there is an approved leave for this date
                  const hasApprovedLeave = approvedLeaves.some(req => {
                    const s = new Date(req.startDate);
                    const e = new Date(req.endDate);
                    return dateObj >= s && dateObj <= e;
                  });

                  const status = getLogStatus(dayLog, currentEmployee, hasApprovedLeave);

                  return (
                    <tr 
                      key={idx} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        isWeekend ? 'bg-slate-55/30 text-gray-400' : 'text-gray-700'
                      }`}
                    >
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono">
                        {dateObj.toLocaleDateString('en-GB')}
                        {isWeekend && <span className="text-[9px] text-gray-400 font-bold uppercase ml-2 bg-gray-100 border border-gray-200 px-1 rounded">Weekend</span>}
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono text-gray-750">
                        {dayLog ? dayLog.checkIn.replace(/ AM| PM/g, '').substring(0, 5) : isWeekend ? '--' : '--'}
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono text-gray-750">
                        {dayLog ? (dayLog.checkOut ? dayLog.checkOut.replace(/ AM| PM/g, '').substring(0, 5) : <span className="text-emerald-600 font-sans font-bold">Active</span>) : '--'}
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono font-bold text-gray-900">
                        {times.workStr}
                      </td>
                      <td className="px-4 py-3 border-b border-gray-200 text-center">
                        {isWeekend ? <span className="text-gray-400">--</span> : <span className={status.color}>{status.label}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
export default AttendanceTab;
