import React, { useState, useEffect } from 'react';
import { LogOut, UserPlus, Users, Search, ClipboardList, Calendar, Play, Square, User, ShieldCheck, ChevronDown } from 'lucide-react';
import type { Company, Employee, AttendanceRecord, TimeOffRequest } from '../types';
import { EmployeeCard } from './EmployeeCard';
import { EmployeeDetailModal } from './EmployeeDetailModal';
import { NewEmployeeModal } from './NewEmployeeModal';
import { AttendanceTab } from './AttendanceTab';
import { TimeOffTab } from './TimeOffTab';
import { AuditLogsModal } from './AuditLogsModal';
import { getAttendanceLogs, saveAttendanceLogs, getTimeOffRequests, saveTimeOffRequests, saveEmployees } from '../utils/storage';
import { attendanceAPI, timeoffAPI, companyAPI } from '../api/client';

interface DashboardProps {
  currentSession: { role: 'hr' | 'employee'; id: string; name: string; companyId: string; companyName: string };
  companies: Company[];
  employees: Employee[];
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onLogOut: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentSession,
  companies,
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onLogOut,
}) => {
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
    companyId: currentSession.companyId || companies[0]?.id || 'demo-company-id',
  };

  // Use session.companyId directly for reliable company lookup (works for HR and employees)
  const activeCompany = companies.find(c => c.id === currentSession.companyId)
    || companies.find(c => c.id === currentEmployeeRecord.companyId)
    || companies[0]
    || { id: 'demo-company-id', name: currentSession.companyName || 'HRMS', logo: '', prefix: 'HR', hrEmail: '' };

  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'timeoff'>('employees');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown states
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Modal states
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showMyProfileModal, setShowMyProfileModal] = useState(false);
  const [showAuditLogsModal, setShowAuditLogsModal] = useState(false);

  // Systray attendance states
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTimeStr, setCheckInTimeStr] = useState<string | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);

  // Local storage states
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);
  const [isBackendOnline, setIsBackendOnline] = useState<boolean>(true);

  useEffect(() => {
    // Initial fetch logs & timeoff
    const fetchBackendData = async () => {
      try {
        const isHealthy = await companyAPI.checkHealth();
        setIsBackendOnline(isHealthy);

        if (isHealthy) {
          const apiLogs = await attendanceAPI.getLogs();
          setLogs(apiLogs);
          saveAttendanceLogs(apiLogs);

          const apiTimeOff = await timeoffAPI.getAll();
          setTimeOffRequests(apiTimeOff);
          saveTimeOffRequests(apiTimeOff);

          const todayStr = new Date().toISOString().split('T')[0];
          const activeLog = apiLogs.find(
            (log) => log.employeeId === currentSession.id && log.date === todayStr && !log.checkOut
          );

          if (activeLog) {
            setIsCheckedIn(true);
            setCheckInTimeStr(activeLog.checkIn.substring(0, 8));
            setCurrentRecordId(activeLog.id);
          }
          return;
        }
      } catch {
        setIsBackendOnline(false);
      }

      // Fallback
      setLogs(getAttendanceLogs());
      setTimeOffRequests(getTimeOffRequests());

      const storedLogs = getAttendanceLogs();
      const todayStr = new Date().toISOString().split('T')[0];
      const activeLog = storedLogs.find(
        (log) => log.employeeId === currentSession.id && log.date === todayStr && !log.checkOut
      );

      if (activeLog) {
        setIsCheckedIn(true);
        setCheckInTimeStr(activeLog.checkIn.substring(0, 8));
        setCurrentRecordId(activeLog.id);
      }
    };

    fetchBackendData();
  }, [currentSession.id]);

  const handleCheckInToggle = async () => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const timeStr = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (!isCheckedIn) {
      // Check In
      try {
        const res = await attendanceAPI.checkIn({
          employeeId: currentSession.id,
          employeeName: currentSession.name,
          companyId: activeCompany.id,
        });

        const newRecord = res.record || {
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
        updateEmployeeStatus(currentSession.id, 'present');
      } catch (err) {
        console.warn('API Checkin fallback:', err);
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
        updateEmployeeStatus(currentSession.id, 'present');
      }
    } else {
      // Check Out
      try {
        const res = await attendanceAPI.checkOut({
          employeeId: currentSession.id,
          employeeName: currentSession.name,
          companyId: activeCompany.id,
        });

        if (res.record) {
          const updatedLogs = logs.map(l => l.id === res.record.id ? res.record : l);
          setLogs(updatedLogs);
          saveAttendanceLogs(updatedLogs);
        }
      } catch (err) {
        console.warn('API Checkout fallback:', err);
        if (currentRecordId) {
          const checkInRecord = logs.find(log => log.id === currentRecordId);
          const updatedLogs = logs.map((log) => {
            if (log.id === currentRecordId) {
              let workingHours = '8h 0m';
              if (checkInRecord) {
                const start = new Date(`${log.date} ${log.checkIn}`);
                const end = new Date(`${dateStr} ${timeStr}`);
                const diffMs = end.getTime() - start.getTime();
                if (diffMs > 0) {
                  const diffHrs = Math.floor(diffMs / 3600000);
                  const diffMins = Math.floor((diffMs % 3600000) / 60000);
                  workingHours = `${diffHrs}h ${diffMins}m`;
                }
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
      }

      setIsCheckedIn(false);
      setCheckInTimeStr(null);
      setCurrentRecordId(null);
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

  const handleApplyTimeOff = async (request: TimeOffRequest) => {
    try {
      const res = await timeoffAPI.create({
        startDate: request.startDate,
        endDate: request.endDate,
        reason: request.reason,
        employeeId: currentSession.id,
        employeeName: currentSession.name,
      });

      const updated = [res.request || request, ...timeOffRequests];
      setTimeOffRequests(updated);
      saveTimeOffRequests(updated);

      if (request.status === 'approved') {
        updateEmployeeStatus(request.employeeId, 'leave');
      }
    } catch (err) {
      console.warn('API timeoff fallback:', err);
      const updated = [request, ...timeOffRequests];
      setTimeOffRequests(updated);
      saveTimeOffRequests(updated);
      if (request.status === 'approved') {
        updateEmployeeStatus(request.employeeId, 'leave');
      }
    }
  };

  const handleApproveTimeOffRequest = async (id: string, status: 'approved' | 'rejected', adminComment?: string) => {
    try {
      if (isBackendOnline) {
        await timeoffAPI.updateStatus(id, status);
      }
      
      const updated = timeOffRequests.map((req) => {
        if (req.id === id) {
          if (status === 'approved') {
            updateEmployeeStatus(req.employeeId, 'leave');
          } else if (status === 'rejected') {
            updateEmployeeStatus(req.employeeId, 'present');
          }
          return { ...req, status, adminComment };
        }
        return req;
      });
      setTimeOffRequests(updated);
      saveTimeOffRequests(updated);
    } catch (err) {
      console.error('Failed to update leave status on backend:', err);
      // Fallback to local update
      const updated = timeOffRequests.map((req) => {
        if (req.id === id) {
          if (status === 'approved') {
            updateEmployeeStatus(req.employeeId, 'leave');
          } else if (status === 'rejected') {
            updateEmployeeStatus(req.employeeId, 'present');
          }
          return { ...req, status, adminComment };
        }
        return req;
      });
      setTimeOffRequests(updated);
      saveTimeOffRequests(updated);
    }
  };

  // Filter employees list by search query and companyId
  const sessionCompanyId = currentSession.companyId || currentEmployeeRecord.companyId;
  
  // Debug: log companyId matching
  if (employees.length > 0) {
    console.log('[Dashboard] Filtering employees:', {
      totalEmployees: employees.length,
      sessionCompanyId,
      employeeCompanyIds: employees.map(e => e.companyId),
    });
  }
  
  const filteredEmployees = employees.filter((emp) => {
    const matchesCompany = emp.companyId === sessionCompanyId;
    if (!matchesCompany) return false;
    
    return `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.loginId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.department && emp.department.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="w-full min-h-screen flex flex-col bg-white overflow-hidden">

      {/* 1. Header Navigation Bar */}
      <header className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center relative select-none">

        {/* Logo and Menu Tabs */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            {activeCompany.logo ? (
              <img src={activeCompany.logo} alt={activeCompany.name} className="h-8 w-auto object-contain max-w-[140px]" />
            ) : (
              <div className="h-8 px-3 bg-[#604058] rounded-lg flex items-center justify-center">
                <span className="text-white font-extrabold text-sm tracking-wide">{activeCompany.name || 'HRMS'}</span>
              </div>
            )}
          </div>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('employees')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'employees'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
            >
              <Users className="w-4 h-4" />
              Employees
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'attendance'
                  ? 'bg-[#604058]/10 text-[#604058]'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
            >
              <ClipboardList className="w-4 h-4" />
              Attendance
            </button>
            <button
              onClick={() => setActiveTab('timeoff')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'timeoff'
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
            <div
              className={`w-2.5 h-2.5 rounded-full border border-white shadow-sm transition-all duration-300 ${isCheckedIn ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                }`}
            />
            {isCheckedIn && (
              <span className="text-[10px] text-gray-500 font-mono font-medium">
                Since {checkInTimeStr}
              </span>
            )}

            <button
              onClick={handleCheckInToggle}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded transition-colors flex items-center gap-1 focus:outline-none ${isCheckedIn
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
              <div className="w-8 h-8 rounded-full bg-[#604058] border border-gray-150 text-white flex items-center justify-center font-bold text-[10px] overflow-hidden shrink-0 shadow-xs">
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
                <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1.5 z-20 animate-fadeIn text-left text-xs font-semibold">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-bold text-gray-800 truncate">{currentSession.name}</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{currentSession.role === 'hr' ? 'HR Administrator' : 'Employee'}</p>
                  </div>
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
                  {currentSession.role === 'hr' && (
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        setShowAuditLogsModal(true);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 text-purple-700 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      Security Audit
                    </button>
                  )}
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

        {/* Tab 1: Employees Directory */}
        {activeTab === 'employees' && (
          <div className="space-y-4">

            {/* Toolbar: NEW button and Search */}
            <div className="flex justify-between items-center gap-4">

              {currentSession.role === 'hr' ? (
                <button
                  onClick={() => setShowNewModal(true)}
                  className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-all active:scale-[0.98]"
                >
                  <UserPlus className="w-4 h-4" />
                  NEW EMPLOYEE
                </button>
              ) : (
                <div className="text-xs text-gray-500 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#604058]" />
                  <span>Employee Registry</span>
                </div>
              )}

              {/* Search Bar */}
              <div className="relative w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search employees, login ID, role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] text-gray-800 placeholder:text-gray-400"
                />
              </div>

            </div>

            {/* Grid of Cards */}
            {filteredEmployees.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs">
                No matching employee records found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 max-w-7xl">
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

        {/* Tab 3: Time Off Management */}
        {activeTab === 'timeoff' && (
          <TimeOffTab
            requests={timeOffRequests}
            employees={employees}
            currentEmployee={currentSession}
            requests={timeOffRequests}
            onApplyTimeOff={handleApplyTimeOff}
            onApproveRequest={handleApproveTimeOffRequest}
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
          companyName={activeCompany.name}
          onClose={() => setSelectedEmployee(null)}
          onUpdateEmployee={onUpdateEmployee}
          onDeleteEmployee={(id) => {
            onDeleteEmployee(id);
            setSelectedEmployee(null);
          }}
        />
      )}

      {/* Modal: My Profile */}
      {showMyProfileModal && (
        <EmployeeDetailModal
          employee={currentEmployeeRecord as Employee}
          viewerRole={currentSession.role}
          isOwnProfile={true}
          companyName={activeCompany.name}
          onClose={() => setShowMyProfileModal(false)}
          onUpdateEmployee={onUpdateEmployee}
        />
      )}

      {/* Modal: Security Audit Logs (HR Admin) */}
      {showAuditLogsModal && (
        <AuditLogsModal
          onClose={() => setShowAuditLogsModal(false)}
        />
      )}

      {/* Modal: New Employee Onboarding */}
      {showNewModal && (
        <NewEmployeeModal
          company={activeCompany as Company}
          employees={employees}
          onClose={() => setShowNewModal(false)}
          onAddEmployee={onAddEmployee}
        />
      )}

    </div>
  );
};

export default Dashboard;
