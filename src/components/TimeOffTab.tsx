import React, { useState } from 'react';
import { Search, Plus, Calendar, Check, X, Upload, Info } from 'lucide-react';
import type { TimeOffRequest, Employee } from '../types';

interface TimeOffTabProps {
  requests: TimeOffRequest[];
  employees: Employee[];
  currentEmployee: { role: 'hr' | 'employee'; id: string; name: string };
  onApplyTimeOff: (request: TimeOffRequest) => void;
  onApproveRequest?: (id: string, status: 'approved' | 'rejected', adminComment?: string) => void;
}

// 2026 Public Holidays List
const PUBLIC_HOLIDAYS = [
  { dateStr: '2026-01-14', name: 'Kite Festival' },
  { dateStr: '2026-01-26', name: 'Republic Day' },
  { dateStr: '2026-03-04', name: 'Dhuleti' },
  { dateStr: '2026-08-15', name: 'Independence Day' },
  { dateStr: '2026-08-28', name: 'Rakhi' },
  { dateStr: '2026-10-02', name: 'Gandhi Jayanti' },
  { dateStr: '2026-11-08', name: 'Diwali' },
  { dateStr: '2026-11-10', name: 'New Year' },
  { dateStr: '2026-11-11', name: 'Bhai Duj' },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const TimeOffTab: React.FC<TimeOffTabProps> = ({
  requests,
  employees,
  currentEmployee,
  onApplyTimeOff,
  onApproveRequest,
}) => {
  const isHR = currentEmployee.role === 'hr';

  // Sub-tabs: 'timeoff' (Time Off) vs 'allocation' (Allocation)
  const [activeSubTab, setActiveSubTab] = useState<'timeoff' | 'allocation'>('timeoff');
  
  // Comment modal states
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentRequestId, setCommentRequestId] = useState<string | null>(null);
  const [commentAction, setCommentAction] = useState<'approved' | 'rejected'>('approved');
  const [adminComment, setAdminComment] = useState('');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Request leave popup modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqEmployeeId, setReqEmployeeId] = useState(currentEmployee.id);
  const [reqType, setReqType] = useState<'paid' | 'sick' | 'unpaid'>('paid');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [attachment, setAttachment] = useState('');

  // Handle certificate uploads
  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setAttachment(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) {
      alert('Please select valid start/end dates and leave remarks.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
      alert('Start date cannot be after end date.');
      return;
    }

    const matchedEmp = employees.find(emp => emp.id === reqEmployeeId);
    const empName = matchedEmp ? `${matchedEmp.firstName} ${matchedEmp.lastName}` : currentEmployee.name;

    const newRequest: TimeOffRequest = {
      id: 'to_' + Date.now(),
      employeeId: reqEmployeeId,
      employeeName: empName,
      startDate,
      endDate,
      reason: reason.trim(),
      status: 'pending',
      type: reqType,
      attachment: reqType === 'sick' ? attachment : undefined,
    };

    onApplyTimeOff(newRequest);
    
    // Reset form states
    setStartDate('');
    setEndDate('');
    setReason('');
    setAttachment('');
    setShowRequestModal(false);
  };

  // Helper calculating days remaining
  const calculateAvailableDays = (empId: string) => {
    const approved = requests.filter(r => r.employeeId === empId && r.status === 'approved');
    
    let paidUsed = 0;
    let sickUsed = 0;

    approved.forEach(req => {
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);
      const diffMs = end.getTime() - start.getTime();
      const diffDays = Math.floor(diffMs / 86400000) + 1;
      
      if (req.type === 'sick') {
        sickUsed += diffDays;
      } else if (req.type === 'paid' || !req.type) {
        paidUsed += diffDays;
      }
    });

    return {
      paid: Math.max(0, 24 - paidUsed),
      sick: Math.max(0, 7 - sickUsed)
    };
  };

  const activeEmployeeId = isHR ? reqEmployeeId : currentEmployee.id;
  const available = calculateAvailableDays(activeEmployeeId);

  // ---------------------------------
  // CALENDAR DAYS HIGHLIGHT MATH
  // ---------------------------------
  const getDayStatus = (dateObj: Date) => {
    const dateStr = dateObj.toLocaleDateString('en-CA'); // safely YYYY-MM-DD
    
    // 1. Check Public Holidays
    const hol = PUBLIC_HOLIDAYS.find(h => h.dateStr === dateStr);
    if (hol) return { status: 'holiday', name: hol.name };

    // 2. Check Leaves for this employee
    const req = requests.find(r => {
      if (r.employeeId !== currentEmployee.id) return false;
      const s = new Date(r.startDate);
      const e = new Date(r.endDate);
      return dateObj >= s && dateObj <= e;
    });

    if (req) {
      return { status: req.status, type: req.type || 'paid' };
    }

    return null;
  };

  // Render a single month calendar block
  const renderMonthCalendar = (monthIdx: number) => {
    const year = 2026; // Mock year for matching list
    const firstDay = new Date(year, monthIdx, 1).getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    const emptySlots = Array.from({ length: firstDay });
    const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div key={monthIdx} className="bg-white border border-gray-150 rounded-lg p-2.5 shadow-sm text-left">
        <h4 className="text-[10px] font-extrabold text-gray-800 border-b border-gray-100 pb-1 mb-1.5 uppercase font-mono">
          {MONTH_NAMES[monthIdx]} {year}
        </h4>
        
        {/* Weekday Initials Header */}
        <div className="grid grid-cols-7 text-[8px] font-bold text-gray-400 text-center mb-1">
          <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-0.5 text-[9px] text-center font-mono">
          {emptySlots.map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {dayNumbers.map(dayNum => {
            const dateObj = new Date(year, monthIdx, dayNum);
            const info = getDayStatus(dateObj);
            
            let bgClass = 'text-gray-700 hover:bg-slate-100';
            let titleText = '';

            if (info) {
              if (info.status === 'holiday') {
                bgClass = 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold rounded-full';
                titleText = info.name || '';
              } else if (info.status === 'approved') {
                bgClass = 'bg-[#a040a0] text-white font-extrabold rounded-full';
                titleText = 'Approved ' + info.type + ' leave';
              } else if (info.status === 'pending') {
                bgClass = 'bg-[#a040a0]/20 text-[#a040a0] font-bold border border-dashed border-[#a040a0] rounded-full';
                titleText = 'Pending Approval';
              } else if (info.status === 'rejected') {
                bgClass = 'text-gray-400 font-medium line-through';
                titleText = 'Refused Leave';
              }
            }

            const handleDayClick = () => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              if (dateObj < today) {
                return; // ignore past dates
              }

              const localDateStr = dateObj.toLocaleDateString('en-CA');
              setStartDate(localDateStr);
              setEndDate(localDateStr);
              setShowRequestModal(true);
            };

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isPast = dateObj < today;

            return (
              <div 
                key={dayNum} 
                onClick={handleDayClick}
                className={`py-0.5 flex items-center justify-center select-none transition-all ${bgClass} ${
                  isPast ? 'cursor-default opacity-85' : 'cursor-pointer hover:bg-[#a040a0]/10 hover:scale-105'
                }`}
                title={titleText}
              >
                {dayNum}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Filtered requests for Admin View
  const filteredRequests = requests.filter(req =>
    req.employeeName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-6 text-left">
      
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-gray-100 gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#604058]" />
          <h2 className="font-extrabold text-gray-900 text-base tracking-tight">Time Off</h2>
        </div>
        
        {/* Right: Search Bar (Admin View Only) */}
        {isHR && (
          <div className="relative w-full sm:max-w-xs ml-auto">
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

      {/* Availability Summary Cards & Action Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Left: NEW request trigger & availability summary indicators aligned next to it */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowRequestModal(true)}
            className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            NEW
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-gray-750">
            <div className="bg-[#604058]/5 border border-[#604058]/10 rounded-lg px-4 py-1.5 text-center shadow-sm">
              <span className="text-[10px] text-gray-400 block mb-0.5 uppercase tracking-wide">Paid time off</span>
              <span className="text-gray-800 font-extrabold font-mono">{available.paid.toString().padStart(2, '0')} Days Available</span>
            </div>

            <div className="bg-[#604058]/5 border border-[#604058]/10 rounded-lg px-4 py-1.5 text-center shadow-sm">
              <span className="text-[10px] text-gray-400 block mb-0.5 uppercase tracking-wide">Sick time off</span>
              <span className="text-gray-800 font-extrabold font-mono">{available.sick.toString().padStart(2, '0')} Days Available</span>
            </div>
          </div>
        </div>

        {/* Right: Toggle subtabs (only for HR/Admin) */}
        {isHR && (
          <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg p-0.5 shrink-0 ml-auto">
            <button
              onClick={() => setActiveSubTab('timeoff')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                activeSubTab === 'timeoff'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Time Off
            </button>
            <button
              onClick={() => setActiveSubTab('allocation')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                activeSubTab === 'allocation'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Allocation
            </button>
          </div>
        )}

      </div>

      {/* ======================================================== */}
      {/* 2. ADMIN VIEW (Time Off List & Approvals) */}
      {/* ======================================================== */}
      {isHR && activeSubTab === 'timeoff' && (
        <div className="space-y-4 animate-fadeIn">
          
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left border-collapse border border-gray-200">
              <thead className="bg-slate-50 text-gray-500 font-bold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 border-r border-b border-gray-200 bg-slate-50">Name</th>
                  <th className="px-4 py-3 border-r border-b border-gray-200 bg-slate-50">Start Date</th>
                  <th className="px-4 py-3 border-r border-b border-gray-200 bg-slate-50">End Date</th>
                  <th className="px-4 py-3 border-r border-b border-gray-200 bg-slate-50">Time off Type</th>
                  <th className="px-4 py-3 border-r border-b border-gray-200 bg-slate-50">Remarks / Certificate</th>
                  <th className="px-4 py-3 border-b border-gray-200 bg-slate-50">Status / Actions</th>
                </tr>
              </thead>
              <tbody className="font-semibold bg-white">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400 font-medium bg-white">
                      No time off requests registered.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/50 bg-white transition-colors">
                      <td className="px-4 py-3 border-r border-b border-gray-200 text-gray-900">{req.employeeName}</td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono text-gray-700">
                        {new Date(req.startDate).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 font-mono text-gray-700">
                        {new Date(req.endDate).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 text-[#604058] capitalize">
                        {req.type || 'paid'} time off
                      </td>
                      <td className="px-4 py-3 border-r border-b border-gray-200 text-gray-500 font-normal">
                        <div className="max-w-[150px] truncate" title={req.reason}>{req.reason}</div>
                        {req.adminComment && (
                          <div className="text-[10px] text-amber-700 font-bold block mt-1 leading-normal">
                            Remarks: {req.adminComment}
                          </div>
                        )}
                        {req.attachment && (
                          <a 
                            href={req.attachment} 
                            download="sick_leave_certificate.png"
                            className="text-[#604058] hover:underline font-bold text-[10px] block mt-1"
                          >
                            Download Certificate
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider select-none ${
                          req.status === 'approved' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : req.status === 'rejected'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {req.status === 'pending' ? 'To Approve' : req.status}
                        </span>

                        {req.status === 'pending' && onApproveRequest && (
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                setCommentRequestId(req.id);
                                setCommentAction('approved');
                                setAdminComment('');
                                setShowCommentModal(true);
                              }}
                              className="p-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors shadow-sm"
                              title="Approve leave"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setCommentRequestId(req.id);
                                setCommentAction('rejected');
                                setAdminComment('');
                                setShowCommentModal(true);
                              }}
                              className="p-1 bg-red-500 hover:bg-red-650 text-white rounded transition-colors shadow-sm"
                              title="Reject / Refuse leave"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 3. EMPLOYEE VIEW (Full Year 2026 Calendar Dashboard) */}
      {/* ======================================================== */}
      {!isHR && activeSubTab === 'timeoff' && (
        <div className="grid lg:grid-cols-12 gap-6 animate-fadeIn">
          
          {/* Left 9-Cols: 12-Month Calendar Grid */}
          <div className="lg:col-span-9 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {MONTH_NAMES.map((_, idx) => renderMonthCalendar(idx))}
            </div>
          </div>

          {/* Right 3-Cols: Combined Legend & Public Holidays List (Same Card) */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-5 shadow-sm text-left">
              
              {/* Legend Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-800 border-b border-gray-100 pb-1.5 uppercase tracking-wider font-mono">Legend</h4>
                <div className="space-y-2 text-xs font-semibold text-gray-700">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-3 bg-[#a040a0]"></span>
                    <span>Validated</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-3 bg-[#a040a0]/30 border border-dashed border-[#a040a0]"></span>
                    <span>To Approve</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-600 text-sm ml-0.5 mr-2">-</span>
                    <span>Refused</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* Public Holidays Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-800 border-b border-gray-100 pb-1.5 uppercase tracking-wider font-mono">Public Holidays</h4>
                
                <div className="space-y-2 text-xs font-medium text-gray-700 max-h-[300px] overflow-y-auto pr-1">
                {[
                  { date: 'Jan 14, 2026', name: 'Kite Festival' },
                  { date: 'Jan 26, 2026', name: 'Republic Day' },
                  { date: 'Mar 4, 2026', name: 'Dhuleti' },
                  { date: 'Aug 15, 2026', name: 'Independence Day' },
                  { date: 'Aug 28, 2026', name: 'Rakhi' },
                  { date: 'Oct 2, 2026', name: 'Gandhi Jayanti' },
                  { date: 'Nov 8, 2026', name: 'Diwali' },
                  { date: 'Nov 10, 2026', name: 'New Year' },
                  { date: 'Nov 11, 2026', name: 'Bhai Duj' },
                ].map((holiday, idx) => (
                  <div key={idx} className="text-gray-700 font-medium">
                    {holiday.date} : {holiday.name}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 4. ALLOCATION SUBTAB VIEW (Details about leave allocations) */}
      {/* ======================================================== */}
      {activeSubTab === 'allocation' && (
        <div className="p-8 text-center border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs animate-fadeIn space-y-2">
          <Info className="w-8 h-8 text-[#604058]/40 mx-auto" />
          <h4 className="font-bold text-gray-700">Time Off Allocation Ledger</h4>
          <p className="max-w-md mx-auto text-gray-500 font-medium">
            This workspace displays standard leave allocations. Paid Time Off allocates 24.00 days annually on January 1st. Sick leave allocates 7.00 days annually.
          </p>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. REQUEST NEW LEAVE POPUP DIALOG MODAL */}
      {/* ======================================================== */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleCreateRequest}
            className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-105 animate-scaleIn text-left"
          >
            
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-1.5 font-bold text-gray-800 text-sm">
                <Calendar className="w-4 h-4 text-[#604058]" />
                <span>Time off Type Request</span>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Form */}
            <div className="p-6 space-y-4 text-xs font-semibold text-gray-600">
              
              {/* Employee Selection */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Employee
                </label>
                {isHR ? (
                  <select
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={reqEmployeeId}
                    onChange={(e) => setReqEmployeeId(e.target.value)}
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    disabled
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-500"
                    value={currentEmployee.name}
                  />
                )}
              </div>

              {/* Time off Type */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Time off Type
                </label>
                <select
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value as any)}
                >
                  <option value="paid">Paid time off</option>
                  <option value="sick">Sick Leave</option>
                  <option value="unpaid">Unpaid Leaves</option>
                </select>
              </div>

              {/* Date Ranges */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Remarks / Reasons */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Leave remarks / reasons
                </label>
                <textarea
                  required
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-855 resize-none"
                  placeholder="Reason for requesting time off..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              {/* Sick Leave Certificate Attachment */}
              {reqType === 'sick' && (
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Attachment (For sick leave certificate)
                  </label>
                  
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => document.getElementById('certificate-upload-input')?.click()}
                      className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-1.5 text-xs text-gray-650 transition-all font-semibold"
                    >
                      <Upload className="w-4 h-4 text-[#604058]" />
                      Upload File
                    </button>
                    <input 
                      type="file" 
                      accept="image/*,application/pdf"
                      id="certificate-upload-input"
                      className="hidden"
                      onChange={handleAttachmentUpload}
                    />
                    {attachment ? (
                      <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                        <Check className="w-3.5 h-3.5" /> File Selected
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-normal">No file chosen</span>
                    )}
                  </div>
                </div>
              )}

              {/* Info Alert on allocations */}
              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg flex items-start gap-2 text-[10px] text-indigo-800 leading-normal font-medium">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Allocations for {reqType === 'sick' ? 'Sick leave (7.00 days)' : reqType === 'paid' ? 'Paid time off (24.00 days)' : 'Unpaid Leaves (Unlimited)'}. Remaining Paid balance: {available.paid} days, Sick: {available.sick} days.
                </span>
              </div>

            </div>

            {/* Modal Footer Buttons */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-750 hover:bg-gray-100 text-xs font-bold rounded-lg transition-colors focus:outline-none"
              >
                Discard
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#a040a0] hover:bg-[#853485] text-white text-xs font-bold rounded-lg transition-colors focus:outline-none"
              >
                Submit
              </button>
            </div>

          </form>
        </div>
      )}
      {showCommentModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden border border-gray-105 animate-scaleIn text-left">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h4 className="font-bold text-gray-800 text-sm">Add Remarks / Comments</h4>
              <button
                type="button"
                onClick={() => setShowCommentModal(false)}
                className="text-gray-400 hover:text-gray-650 p-1 rounded-lg focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs font-semibold text-gray-650">
              <div>
                <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider mb-1">
                  Reason / Remarks (Optional)
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-800 resize-none"
                  placeholder="Enter remarks for approval or rejection"
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCommentModal(false)}
                  className="px-3 py-1.5 border border-gray-200 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (commentRequestId && onApproveRequest) {
                      onApproveRequest(commentRequestId, commentAction, adminComment);
                    }
                    setShowCommentModal(false);
                  }}
                  className={`px-3 py-1.5 text-white rounded-lg transition-colors focus:outline-none ${
                    commentAction === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  Confirm {commentAction === 'approved' ? 'Approval' : 'Rejection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default TimeOffTab;
