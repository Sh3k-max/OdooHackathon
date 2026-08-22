import React, { useState, useEffect } from 'react';
import { LogOut, UserPlus, Users, Search, ClipboardList, Calendar, Play, Square, User, ShieldCheck, ChevronDown, LayoutDashboard, Bell } from 'lucide-react';
import type { Company, Employee, AttendanceRecord, TimeOffRequest } from '../types';
import { EmployeeCard } from './EmployeeCard';
import { EmployeeDetailModal } from './EmployeeDetailModal';
import { NewEmployeeModal } from './NewEmployeeModal';
import { AttendanceTab } from './AttendanceTab';
import { TimeOffTab } from './TimeOffTab';
import { getAttendanceLogs, saveAttendanceLogs, getTimeOffRequests, saveTimeOffRequests, saveEmployees } from '../utils/storage';

interface DashboardProps {
  currentSession: { role: 'hr' | 'employee'; id: string; name: string };
  companies: Company[];
  employees: Employee[];
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onLogOut: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentSession,
  companies,
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onLogOut,
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'employees' | 'attendance' | 'timeoff'>(
    currentSession.role === 'employee' ? 'dashboard' : 'employees'
  );
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown states
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Modal states
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showMyProfileModal, setShowMyProfileModal] = useState(false);

  // Systray attendance states
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTimeStr, setCheckInTimeStr] = useState<string | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);

  // Local storage states
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);

  const activeCompany = companies[0] || { id: 'demo-company-id', name: 'Odoo India', logo: '' };

  useEffect(() => {
    setLogs(getAttendanceLogs());
    setTimeOffRequests(getTimeOffRequests());

    // Check if the current employee has an active check-in record for today
    const storedLogs = getAttendanceLogs();
    const todayStr = new Date().toISOString().split('T')[0];
    const activeLog = storedLogs.find(
      (log) => log.employeeId === currentSession.id && log.date === todayStr && !log.checkOut
    );

    if (activeLog) {
      setIsCheckedIn(true);
      setCheckInTimeStr(activeLog.checkIn.substring(0, 8)); // Grab time substring (e.g. "09:30:15")
      setCurrentRecordId(activeLog.id);
    }
  }, [currentSession.id]);

  const handleCheckInToggle = () => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const timeStr = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (!isCheckedIn) {
      // Check In
      const newRecord: AttendanceRecord = {
        id: 'att_' + Date.now(),
        employeeId: currentSession.id,
        employeeName: currentSession.name,
        date: dateStr,
        checkIn: timeStr,
      };

      const updatedLogs = [newRecord, ...logs];
      setLogs(updatedLogs);
      saveAttendanceLogs(updatedLogs);

      setIsCheckedIn(true);
      setCheckInTimeStr(timeStr.substring(0, 8));
      setCurrentRecordId(newRecord.id);

      // Update employee status badge locally
      updateEmployeeStatus(currentSession.id, 'present');
    } else {
      // Check Out
      if (currentRecordId) {
        const checkInRecord = logs.find(log => log.id === currentRecordId);
        
        const updatedLogs = logs.map((log) => {
          if (log.id === currentRecordId) {
            // Calculate hours worked
            let workingHours = '0h 0m';
            if (checkInRecord) {
              const start = new Date(`${log.date} ${log.checkIn}`);
              const end = new Date(`${dateStr} ${timeStr}`);
              const diffMs = end.getTime() - start.getTime();
              const diffHrs = Math.floor(diffMs / 3600000);
              const diffMins = Math.floor((diffMs % 3600000) / 60000);
              workingHours = `${diffHrs}h ${diffMins}m`;
            }

            return {
              ...log,
              checkOut: timeStr,
              workingHours: workingHours,
            };
          }
          return log;
        });

        setLogs(updatedLogs);
        saveAttendanceLogs(updatedLogs);
      }

      setIsCheckedIn(false);
      setCheckInTimeStr(null);
      setCurrentRecordId(null);

      // Update employee status badge locally
      updateEmployeeStatus(currentSession.id, 'absent');
    }
  };

  const updateEmployeeStatus = (empId: string, status: 'present' | 'leave' | 'absent') => {
    const updated = employees.map(emp => {
      if (emp.id === empId || emp.loginId === empId) {
        return {
          ...emp,
          status: status,
          attendanceStatus: status === 'present' ? 'checked_in' as const : 'checked_out' as const
        };
      }
      return emp;
    });
    saveEmployees(updated);
  };

  const handleApplyTimeOff = (request: TimeOffRequest) => {
    const updated = [request, ...timeOffRequests];
    setTimeOffRequests(updated);
    saveTimeOffRequests(updated);

    // If approved, update status to leave
    if (request.status === 'approved') {
      updateEmployeeStatus(request.employeeId, 'leave');
    }
  };

  const handleApproveTimeOffRequest = (id: string, status: 'approved' | 'rejected', adminComment?: string) => {
    const updated = timeOffRequests.map((req) => {
      if (req.id === id) {
        // Update employee presence status
        if (status === 'approved') {
          updateEmployeeStatus(req.employeeId, 'leave');
        }
        return { ...req, status, adminComment };
      }
      return req;
    });
    setTimeOffRequests(updated);
    saveTimeOffRequests(updated);
  };

  // Filter employees list by search query
  const filteredEmployees = employees.filter((emp) =>
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Find current logged-in employee record for Profile view
  const currentEmployeeRecord: Employee = employees.find(
    (emp) => emp.id === currentSession.id || emp.loginId === currentSession.id
  ) || {
    id: currentSession.id,
    loginId: currentSession.id,
    firstName: currentSession.name.split(' ')[0] || 'User',
    lastName: currentSession.name.split(' ')[1] || 'HR',
    email: 'admin@odooindia.com',
    phone: '+91 99999 88888',
    yearOfJoining: 2026,
    serialNo: 0,
    status: 'present' as const,
    attendanceStatus: 'checked_in' as const,
    password: '',
    isTempPassword: false,
    companyId: activeCompany.id,
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-white overflow-hidden">
      
      {/* 1. Header Navigation Bar */}
      <header className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center relative select-none">
        
        {/* Logo and Menu Tabs */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            {activeCompany.logo ? (
              <img src={activeCompany.logo} alt="Logo" className="h-6 w-auto object-contain" />
            ) : (
              <img src="/logo.png" alt="Odoo Logo" className="h-8 w-auto object-contain" />
            )}
          </div>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('employees')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'employees'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <Users className="w-4 h-4" />
              Employees
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'attendance'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              Attendance
            </button>
            <button
              onClick={() => setActiveTab('timeoff')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'timeoff'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Time Off
            </button>
          </nav>
        </div>

        {/* Check In / Check Out Systray & Profile Dropdown */}
        <div className="flex items-center gap-4">
          
          {/* Systray Check In Check Out Widget */}
          <div className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-lg shadow-sm">
            {/* Status Dot */}
            <div
              className={`w-2.5 h-2.5 rounded-full border border-white shadow-sm transition-all duration-300 ${
                isCheckedIn ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
              }`}
            />
            {isCheckedIn && (
              <span className="text-[10px] text-gray-500 font-mono font-medium">
                Since {checkInTimeStr}
              </span>
            )}
            
            <button
              onClick={handleCheckInToggle}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded transition-colors flex items-center gap-1 focus:outline-none ${
                isCheckedIn
                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                  : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
              }`}
            >
              {isCheckedIn ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  Check Out
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  Check IN
                </>
              )}
            </button>
          </div>

          {/* User Profile Avatar Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-1.5 hover:bg-gray-100 p-1.5 rounded-lg transition-colors focus:outline-none"
            >
              <div className="w-8 h-8 rounded-full bg-[#604058] border border-gray-150 text-white flex items-center justify-center font-bold text-[10px] overflow-hidden shrink-0">
                {currentEmployeeRecord && (currentEmployeeRecord as any).avatar ? (
                  <img src={(currentEmployeeRecord as any).avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  currentSession.name.substring(0, 2).toUpperCase()
                )}
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* Dropdown Menu */}
            {showProfileDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileDropdown(false)} />
                <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg py-1.5 z-20 animate-fadeIn text-left text-xs font-semibold">
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      setShowMyProfileModal(true);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-700 flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      onLogOut();
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600 border-t border-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </>
            )}
          </div>

        </div>
      </header>

      {/* 2. Main Content Tabs Rendering */}
      <main className="flex-1 p-6 bg-white overflow-y-auto">
        
        {/* Tab 0: Dashboard Summary Overview */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <LayoutDashboard className="w-5 h-5 text-[#604058]" />
              <h2 className="font-extrabold text-gray-900 text-base tracking-tight">Dashboard Overview</h2>
            </div>

            {/* A. Standalone Quick-Access Cards Grid (2x2 Layout) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
              
              {/* Card A: My Profile */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-[180px]">
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">My Profile</span>
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#604058]/10 text-[#604058] flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
                      {currentEmployeeRecord.avatar ? (
                        <img src={currentEmployeeRecord.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span>{currentEmployeeRecord.firstName ? currentEmployeeRecord.firstName.substring(0, 1) : 'U'}{currentEmployeeRecord.lastName ? currentEmployeeRecord.lastName.substring(0, 1) : 'P'}</span>
                      )}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <h4 className="text-xs font-bold text-gray-850 truncate">{currentEmployeeRecord.firstName} {currentEmployeeRecord.lastName}</h4>
                      <p className="text-[9px] text-gray-400 truncate">{currentSession.role === 'hr' ? 'HR Manager' : 'Employee'}</p>
                    </div>
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500 space-y-0.5 pt-1">
                    <div>Dept: <span className="text-gray-700 font-bold">{currentEmployeeRecord.department || 'R&D / Customization'}</span></div>
                    <div>Location: <span className="text-gray-700 font-bold">{currentEmployeeRecord.location || 'Gandhinagar, India'}</span></div>
                  </div>
                </div>
                <button
                  onClick={() => setShowMyProfileModal(true)}
                  className="w-full py-1.5 bg-slate-50 border border-gray-200 hover:bg-slate-100 text-gray-700 text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-wider"
                >
                  View Profile Details
                </button>
              </div>

              {/* Card B: Attendance Check */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-[180px]">
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Attendance Check</span>
                  <div className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5 leading-none">
                    <span className={`w-2 h-2 rounded-full ${isCheckedIn ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                    <span>{isCheckedIn ? 'Status: Active Check-In' : 'Status: Checked Out'}</span>
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500 space-y-0.5 pt-1 leading-normal">
                    <div>Today: <span className="text-gray-700 font-bold">{new Date().toLocaleDateString('en-GB')}</span></div>
                    <div>Check-In: <span className="text-gray-750 font-bold font-mono">{isCheckedIn ? checkInTimeStr : '--:--'}</span></div>
                    <div>Present Days: <span className="text-gray-750 font-bold font-mono">
                      {(() => {
                        const currYear = new Date().getFullYear();
                        const currMonth = new Date().getMonth();
                        const employeeLogsForMonth = logs.filter(log => {
                          const logDate = new Date(log.date);
                          return log.employeeId === currentSession.id &&
                            logDate.getFullYear() === currYear &&
                            logDate.getMonth() === currMonth;
                        });
                        let score = 0;
                        employeeLogsForMonth.forEach(log => {
                          if (log.checkOut) {
                            try {
                              const start = new Date(`${log.date} ${log.checkIn}`);
                              const end = new Date(`${log.date} ${log.checkOut}`);
                              if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                                const diffMs = end.getTime() - start.getTime();
                                const elapsedMins = Math.floor(diffMs / 60000);
                                const breakMins = (currentEmployeeRecord.salaryInfo?.breakTime || 1) * 60;
                                const netMins = Math.max(0, elapsedMins - breakMins);
                                if (netMins > 0 && netMins < 300) {
                                  score += 0.5;
                                  return;
                                }
                              }
                            } catch {}
                          }
                          score += 1;
                        });
                        return score;
                      })()} Days Present
                    </span></div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('attendance')}
                  className="w-full py-1.5 bg-[#604058]/5 hover:bg-[#604058]/10 text-[#604058] text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-wider"
                >
                  Open Timeline
                </button>
              </div>

              {/* Card C: Leave Summary */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-[180px]">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Leave Summary</span>
                  <div className="space-y-1 text-[10px] font-semibold text-gray-500">
                    <div className="flex justify-between items-center">
                      <span>Paid Leaves Available:</span>
                      <span className="font-mono text-gray-800 font-bold">24.00 Days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Sick Leaves Available:</span>
                      <span className="font-mono text-gray-800 font-bold">07.00 Days</span>
                    </div>
                    <div className="flex justify-between items-center pt-0.5 border-t border-gray-100 mt-1">
                      <span>Pending Leave Requests:</span>
                      <span className="font-mono text-[#604058] font-bold">
                        {timeOffRequests.filter(req => req.employeeId === currentSession.id && req.status === 'pending').length} Requests
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('timeoff')}
                  className="w-full py-1.5 bg-[#604058] hover:bg-[#4d3346] text-white text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-wider"
                >
                  Apply for Time Off
                </button>
              </div>

              {/* Card D: Portal Information */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-[180px]">
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Portal Information</span>
                  <p className="text-[10px] text-gray-550 font-medium leading-relaxed">
                    Upload documents/transcripts directly, check real-time attendance timelines, view read-only salary structures, and manage pending leaves.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowMyProfileModal(true);
                  }}
                  className="w-full py-1.5 bg-slate-50 border border-gray-200 hover:bg-slate-100 text-gray-700 text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-wider"
                >
                  Manage Documents
                </button>
              </div>

            </div>

            {/* B. Alert Feed & Activities (Flat List with divide-y and no inner card borders) */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm text-left">
              <div className="flex items-center gap-1.5 pb-2 border-b border-gray-100 mb-2.5">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Alert Feed & Activities</h4>
              </div>

              <div className="divide-y divide-gray-100 text-xs font-semibold text-gray-600">
                {/* Row 1: Attendance Status Alert */}
                <div className="flex gap-2.5 py-3 items-center">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    isCheckedIn ? 'bg-emerald-50 text-emerald-600 animate-pulse' : 'bg-red-50 text-red-500'
                  }`}>
                    <Bell className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-gray-800 leading-tight">Attendance Check Alert</div>
                    <p className="text-[9.5px] text-gray-405 font-medium leading-none mt-0.5">
                      {isCheckedIn ? `Checked IN for work. Active check-in logged at ${checkInTimeStr}.` : 'Checked OUT. Remember to clock-in for the shift.'}
                    </p>
                  </div>
                </div>

                {/* Row 2: Leave Request alerts */}
                <div className="flex gap-2.5 py-3 items-center">
                  <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-gray-800 leading-tight">Time Off Registry Notification</div>
                    <p className="text-[9.5px] text-gray-405 font-medium leading-none mt-0.5 truncate">
                      {timeOffRequests.filter(req => req.employeeId === currentSession.id).length > 0 ? (
                        `Your leave request is currently: ${timeOffRequests.filter(req => req.employeeId === currentSession.id)[0].status.toUpperCase()}`
                      ) : (
                        'No pending leave requests logged in your directory.'
                      )}
                    </p>
                  </div>
                </div>

                {/* Row 3: Public Holiday Alert */}
                <div className="flex gap-2.5 py-3 items-center">
                  <span className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Bell className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-gray-800 leading-tight">Upcoming Public Holiday</div>
                    <p className="text-[9.5px] text-gray-405 font-medium leading-none mt-0.5">
                      Next public holiday: Kite Festival on January 14, 2026.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 1: Employees Directory */}
        {activeTab === 'employees' && (
          <div className="space-y-4">
            
            {/* Toolbar: NEW button and Search */}
            <div className="flex justify-between items-center gap-4">
              
              {currentSession.role === 'hr' ? (
                <button
                  onClick={() => setShowNewModal(true)}
                  className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  NEW
                </button>
              ) : (
                <div className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-gray-400" />
                  Employee Directory Access
                </div>
              )}

              {/* Search Bar */}
              <div className="relative w-64 max-w-full">
                <input
                  type="text"
                  placeholder="Search Employee..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Grid of Cards */}
            {filteredEmployees.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs">
                No matching employee records found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredEmployees.map((emp) => (
                  <EmployeeCard
                    key={emp.id}
                    employee={emp}
                    onClick={() => setSelectedEmployee(emp)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Attendance Logs */}
        {activeTab === 'attendance' && (
          <AttendanceTab
            logs={logs}
            employees={employees}
            timeOffRequests={timeOffRequests}
            viewerRole={currentSession.role}
            currentSessionId={currentSession.id}
          />
        )}

        {/* Tab 3: Time Off Requests */}
        {activeTab === 'timeoff' && (
          <TimeOffTab
            requests={timeOffRequests}
            employees={employees}
            currentEmployee={currentSession}
            onApplyTimeOff={handleApplyTimeOff}
            onApproveRequest={currentSession.role === 'hr' ? handleApproveTimeOffRequest : undefined}
          />
        )}

      </main>

      {/* 3. Modals Overlay */}
      
      {/* Modal A: View employee profile details (View Only) */}
      {selectedEmployee && (
        <EmployeeDetailModal
          employee={selectedEmployee}
          viewerRole={currentSession.role}
          isOwnProfile={selectedEmployee.id === currentSession.id || selectedEmployee.loginId === currentSession.id}
          onClose={() => setSelectedEmployee(null)}
          onUpdateEmployee={onUpdateEmployee}
        />
      )}

      {/* Modal B: Register New Employee Form Modal */}
      {showNewModal && (
        <NewEmployeeModal
          company={activeCompany}
          employees={employees}
          onClose={() => setShowNewModal(false)}
          onAddEmployee={onAddEmployee}
        />
      )}

      {/* Modal C: Logged-in User's "My Profile" Form View */}
      {showMyProfileModal && (
        <EmployeeDetailModal
          employee={currentEmployeeRecord as Employee}
          viewerRole={currentSession.role}
          isOwnProfile={true}
          onClose={() => setShowMyProfileModal(false)}
          onUpdateEmployee={onUpdateEmployee}
        />
      )}

    </div>
  );
};
export default Dashboard;
