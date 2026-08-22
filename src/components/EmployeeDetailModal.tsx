import React, { useState } from 'react';
import { X, Mail, Phone, Eye, Plus, CheckCircle, Lock, ShieldAlert, Key, FileText, CalendarCheck, AlertTriangle } from 'lucide-react';
import type { Employee } from '../types';
import { getAttendanceLogs, getTimeOffRequests, MONTH_NAMES, getBusinessDaysInMonth } from '../utils/storage';

interface EmployeeDetailModalProps {
  employee: Employee;
  viewerRole: 'hr' | 'employee';
  isOwnProfile: boolean;
  companyName?: string;
  onClose: () => void;
  onUpdateEmployee?: (updated: Employee) => void;
  onDeleteEmployee?: (id: string) => void;
}

export const EmployeeDetailModal: React.FC<EmployeeDetailModalProps> = ({
  employee,
  viewerRole,
  isOwnProfile,
  companyName,
  onClose,
  onUpdateEmployee,
  onDeleteEmployee,
}) => {
  const [activeTab, setActiveTab] = useState<'resume' | 'private' | 'salary' | 'security' | 'documents'>('resume');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [documents, setDocuments] = useState<Array<{ id: string; name: string; fileUrl: string; uploadedAt: string }>>(employee.documents || []);
  const [issuedPayslips, setIssuedPayslips] = useState<Array<{ id: string; month: number; year: number; baseSalary: number; netPaidDays: number; finalPayout: number; issuedAt: string }>>(employee.issuedPayslips || []);

  // Profile Avatar Data URL state
  const [avatar, setAvatar] = useState(employee.avatar || '');

  // Editable Header Details (Only editable by HR Admin)
  const [department, setDepartment] = useState(employee.department || 'R&D / Customization');
  const [manager, setManager] = useState(employee.manager || 'Marc Shadow');
  const [location, setLocation] = useState(employee.location || 'Gandhinagar, India');

  // Resume state
  const [about, setAbout] = useState(employee.about || '');
  const [jobLove, setJobLove] = useState(employee.jobLove || '');
  const [interests, setInterests] = useState(employee.interests || '');
  const [skills, setSkills] = useState<string[]>(employee.skills || []);
  const [newSkill, setNewSkill] = useState('');
  const [certifications, setCertifications] = useState<string[]>(employee.certifications || []);
  const [newCert, setNewCert] = useState('');

  // Private Info state
  const [dob, setDob] = useState(employee.dob || '1995-04-12');
  const [residingAddress, setResidingAddress] = useState(employee.residingAddress || 'Flat 402, Sunshine Heights, Gandhinagar, Gujarat');
  const [nationality, setNationality] = useState(employee.nationality || 'Indian');
  const [personalEmail, setPersonalEmail] = useState(employee.personalEmail || 'john.doe.personal@gmail.com');
  const [gender, setGender] = useState(employee.gender || 'Male');
  const [maritalStatus, setMaritalStatus] = useState(employee.maritalStatus || 'Single');
  const [bankAccount, setBankAccount] = useState(employee.bankAccount || '50100492817281');
  const [bankName, setBankName] = useState(employee.bankName || 'HDFC Bank');
  const [ifscCode, setIfscCode] = useState(employee.ifscCode || 'HDFC0000123');
  const [panNo, setPanNo] = useState(employee.panNo || 'ABCDE1234F');
  const [uanNo, setUanNo] = useState(employee.uanNo || '100123456789');
  const [empCode, setEmpCode] = useState(employee.empCode || 'EMP001');

  // Salary state
  const [monthWage, setMonthWage] = useState<number>(employee.salaryInfo?.monthWage || 50000);
  const [workingDays, setWorkingDays] = useState<number>(employee.salaryInfo?.workingDays || 5);
  const [workingHours, setWorkingHours] = useState<number>(employee.salaryInfo?.workingHours || 40);
  const [breakTime, setBreakTime] = useState<number>(employee.salaryInfo?.breakTime || 1);

  // Security state
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Check roles
  const isHR = viewerRole === 'hr';
  const canEditDetails = isHR || isOwnProfile; // HR Admin can edit all; Employees can edit their own

  // Salary Calculations according to the mockup:
  // Basic = 50% of Wage
  const basicSalary = Number((monthWage * 0.5).toFixed(2));
  // HRA = 50% of Basic
  const hra = Number((basicSalary * 0.5).toFixed(2));
  // Standard Allowance = 4167
  const standardAllowance = 4167.00;
  // Performance Bonus = 8.33% of Basic
  const performanceBonus = Number((basicSalary * 0.0833).toFixed(2));
  // Leave Travel Allowance = 8.333% of Basic
  const lta = Number((basicSalary * 0.08333).toFixed(2));
  // Fixed Allowance = Wage - Basic - HRA - Standard - Performance - LTA
  const rawFixed = monthWage - basicSalary - hra - standardAllowance - performanceBonus - lta;
  const fixedAllowance = Number((rawFixed > 0 ? rawFixed : 0).toFixed(2));

  // PF Contribution = 12% of Basic Salary
  const pfEmployee = Number((basicSalary * 0.12).toFixed(2));
  const pfEmployer = Number((basicSalary * 0.12).toFixed(2));
  const professionalTax = 200.00;

  // Dynamic Payslip Preview Calculations
  const currYear = new Date().getFullYear();
  const currMonth = new Date().getMonth();
  const currMonthName = MONTH_NAMES[currMonth];

  // Present Days
  const attendanceLogs = getAttendanceLogs();
  const employeeLogs = attendanceLogs.filter(log => {
    const logDate = new Date(log.date);
    return log.employeeId === employee.id &&
           logDate.getFullYear() === currYear &&
           logDate.getMonth() === currMonth;
  });
  const daysPresent = employeeLogs.length;

  // Leaves
  const leaves = getTimeOffRequests();
  const approvedLeaves = leaves.filter(req => {
    if (req.employeeId !== employee.id || req.status !== 'approved') return false;
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    return (start.getFullYear() === currYear && start.getMonth() === currMonth) ||
           (end.getFullYear() === currYear && end.getMonth() === currMonth);
  });

  let leavesCount = 0;
  approvedLeaves.forEach(req => {
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    const temp = new Date(start);
    while (temp <= end) {
      if (temp.getFullYear() === currYear && temp.getMonth() === currMonth) {
        const day = temp.getDay();
        if (day !== 0 && day !== 6) { // Weekdays only
          leavesCount++;
        }
      }
      temp.setDate(temp.getDate() + 1);
    }
  });

  // Total Business Days
  const totalBusinessDays = getBusinessDaysInMonth(currYear, currMonth);

  // Unpaid/Missing Days
  const unpaidDays = Math.max(0, totalBusinessDays - daysPresent - leavesCount);

  // Net Payable Days
  const netPayableDays = Math.min(totalBusinessDays, daysPresent + leavesCount);

  // Payable Salary = (monthWage / totalBusinessDays) * netPayableDays
  const payableSalary = Number(((monthWage / totalBusinessDays) * netPayableDays).toFixed(2));

  const handleImageUploadClick = () => {
    if (canEditDetails) {
      document.getElementById('profile-photo-upload')?.click();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const base64 = loadEvent.target?.result as string;
        setAvatar(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCert.trim() && !certifications.includes(newCert.trim())) {
      setCertifications([...certifications, newCert.trim()]);
      setNewCert('');
    }
  };

  const handleSaveChanges = () => {
    if (!onUpdateEmployee) return;
    setErrorMsg('');

    const updatedEmployee: Employee = {
      ...employee,
      avatar,
      department,
      manager,
      location,
      about,
      jobLove,
      interests,
      skills,
      certifications,
      dob,
      residingAddress,
      nationality,
      personalEmail,
      gender,
      maritalStatus,
      bankAccount,
      bankName,
      ifscCode,
      panNo,
      uanNo,
      empCode,
      salaryInfo: {
        monthWage,
        workingDays,
        workingHours,
        breakTime,
      },
      documents,
      issuedPayslips,
    };

    onUpdateEmployee(updatedEmployee);
    setSuccessMsg('Profile changes saved successfully!');
    setTimeout(() => {
      setSuccessMsg('');
    }, 2000);
  };

  const handleIssuePayslip = () => {
    const newPayslip = {
      id: 'slip_' + Date.now(),
      month: currMonth,
      year: currYear,
      baseSalary: monthWage,
      netPaidDays: netPayableDays,
      finalPayout: payableSalary,
      issuedAt: new Date().toLocaleDateString('en-GB')
    };
    const updated = [...issuedPayslips, newPayslip];
    setIssuedPayslips(updated);
    setSuccessMsg('Payslip issued and locked successfully!');
    
    if (onUpdateEmployee) {
      onUpdateEmployee({
        ...employee,
        avatar,
        department,
        manager,
        location,
        about,
        jobLove,
        interests,
        skills,
        certifications,
        dob,
        residingAddress,
        nationality,
        personalEmail,
        gender,
        maritalStatus,
        bankAccount,
        bankName,
        ifscCode,
        panNo,
        uanNo,
        empCode,
        salaryInfo: {
          monthWage,
          workingDays,
          workingHours,
          breakTime,
        },
        documents,
        issuedPayslips: updated
      });
    }
    setTimeout(() => {
      setSuccessMsg('');
    }, 2000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (currPassword !== employee.password) {
      setErrorMsg('Incorrect current password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    if (onUpdateEmployee) {
      const updated: Employee = {
        ...employee,
        password: newPassword,
        isTempPassword: false,
      };
      onUpdateEmployee(updated);
      setSuccessMsg('Password updated successfully!');
      setCurrPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccessMsg(''), 2500);
    }
  };

  const handleDeleteEmployee = () => {
    if (window.confirm(`Are you sure you want to permanently delete employee ${employee.firstName} ${employee.lastName}?`)) {
      if (onDeleteEmployee) {
        onDeleteEmployee(employee.id);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden border border-gray-100 animate-scaleIn text-left flex flex-col max-h-[90vh]">
        
        {/* Hidden Input for Photo Upload */}
        <input 
          type="file" 
          accept="image/*" 
          id="profile-photo-upload" 
          className="hidden" 
          onChange={handleImageUpload} 
        />

        {/* Header Title */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
          <div className="flex items-center gap-1.5 font-bold text-gray-800 text-sm">
            <Eye className="w-4 h-4 text-[#604058]" />
            <span>{isHR ? 'Employee Profile Editor (Admin)' : isOwnProfile ? 'My Profile Editor' : 'Employee Profile (View Only)'}</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Frame */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">

          {successMsg && (
            <div className="p-3 bg-green-50 border border-green-100 rounded-lg flex items-center gap-2 text-xs text-green-800 animate-fadeIn">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-xs text-red-800 animate-fadeIn">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Header Detail Card layout */}
          <div className="bg-slate-50 border border-gray-200 rounded-xl p-5 grid md:grid-cols-12 gap-6 relative">
            
            {/* Left: Avatar with Edit Pen Option */}
            <div className="md:col-span-5 flex items-center gap-4 border-r border-gray-200 pr-4">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-full bg-[#604058]/10 border border-gray-200 text-[#604058] flex items-center justify-center font-extrabold text-2xl shadow-md select-none overflow-hidden">
                  {avatar ? (
                    <img src={avatar} alt="Profile photo" className="w-full h-full object-cover" />
                  ) : (
                    <span>{employee.firstName.substring(0, 1) + employee.lastName.substring(0, 1)}</span>
                  )}
                </div>
                {/* Photo upload trigger */}
                {canEditDetails && (
                  <button 
                    type="button" 
                    onClick={handleImageUploadClick}
                    title="Change Profile Picture"
                    className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#604058] hover:bg-[#4d3346] border-2 border-white rounded-full flex items-center justify-center text-white shadow-md transition-all z-10"
                  >
                    <svg className="w-3.5 h-3.5 fill-current text-white" viewBox="0 0 24 24">
                      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-base font-bold text-gray-900 leading-tight truncate">
                  {employee.firstName} {employee.lastName}
                </h2>
                <p className="text-[10px] text-gray-400 font-mono tracking-wider">{employee.loginId}</p>
                <div className="text-[11px] text-gray-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{employee.email}</span>
                </div>
                <div className="text-[11px] text-gray-500 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>{employee.phone}</span>
                </div>
              </div>
            </div>

            {/* Right: Company details meta */}
            <div className="md:col-span-7 grid grid-cols-2 gap-4 text-xs font-medium text-gray-600 self-center">
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-bold block mb-0.5">Company</span>
                <span className="text-gray-800 font-bold">{companyName || 'HRMS'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-bold block mb-0.5">Department</span>
                {isHR ? (
                  <input
                    type="text"
                    className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-[#604058] text-xs font-semibold text-gray-800 bg-white w-full"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                ) : (
                  <span className="text-gray-800 font-bold">{department}</span>
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-bold block mb-0.5">Manager</span>
                {isHR ? (
                  <input
                    type="text"
                    className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-[#604058] text-xs font-semibold text-gray-800 bg-white w-full"
                    value={manager}
                    onChange={(e) => setManager(e.target.value)}
                  />
                ) : (
                  <span className="text-gray-800 font-bold">{manager}</span>
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-bold block mb-0.5">Location</span>
                {isHR ? (
                  <input
                    type="text"
                    className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-[#604058] text-xs font-semibold text-gray-800 bg-white w-full"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                ) : (
                  <span className="text-gray-800 font-bold">{location}</span>
                )}
              </div>
            </div>

          </div>

          {/* 2. Tabs Selector Menu */}
          <div className="flex border-b border-gray-200 text-xs font-bold gap-4 select-none shrink-0">
            <button
              onClick={() => setActiveTab('resume')}
              className={`pb-2.5 px-1 border-b-2 transition-all ${
                activeTab === 'resume'
                  ? 'border-[#604058] text-[#604058]'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Resume
            </button>
            <button
              onClick={() => setActiveTab('private')}
              className={`pb-2.5 px-1 border-b-2 transition-all ${
                activeTab === 'private'
                  ? 'border-[#604058] text-[#604058]'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Private Info
            </button>
            {(isHR || isOwnProfile) && (
              <button
                onClick={() => setActiveTab('salary')}
                className={`pb-2.5 px-1 border-b-2 transition-all ${
                  activeTab === 'salary'
                    ? 'border-[#604058] text-[#604058]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Salary Info
              </button>
            )}
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab('security')}
                className={`pb-2.5 px-1 border-b-2 transition-all ${
                  activeTab === 'security'
                    ? 'border-[#604058] text-[#604058]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Security
              </button>
            )}
            <button
              onClick={() => setActiveTab('documents')}
              className={`pb-2.5 px-1 border-b-2 transition-all ${
                activeTab === 'documents'
                  ? 'border-[#604058] text-[#604058]'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Documents
            </button>
          </div>

          {/* 3. Tab Contents Layouts */}

          {/* TAB 1: RESUME */}
          {activeTab === 'resume' && (
            <div className="grid md:grid-cols-12 gap-8 animate-fadeIn">
              
              {/* Left Column: About/Info */}
              <div className="md:col-span-8 space-y-5">
                
                {/* About Block */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">About</h4>
                  {canEditDetails ? (
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700 resize-none"
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                    />
                  ) : (
                    <p className="text-xs text-gray-600 leading-relaxed bg-slate-50 border border-slate-100 p-3 rounded-lg">
                      {about || 'No descriptive about section added yet.'}
                    </p>
                  )}
                </div>

                {/* Job Love Block */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">What I Love About My Job</h4>
                  {canEditDetails ? (
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700 resize-none"
                      value={jobLove}
                      onChange={(e) => setJobLove(e.target.value)}
                    />
                  ) : (
                    <p className="text-xs text-gray-600 leading-relaxed bg-slate-50 border border-slate-100 p-3 rounded-lg">
                      {jobLove || 'No job-love logs recorded.'}
                    </p>
                  )}
                </div>

                {/* Hobbies Block */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">My Interests and Hobbies</h4>
                  {canEditDetails ? (
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700 resize-none"
                      value={interests}
                      onChange={(e) => setInterests(e.target.value)}
                    />
                  ) : (
                    <p className="text-xs text-gray-600 leading-relaxed bg-slate-50 border border-slate-100 p-3 rounded-lg">
                      {interests || 'No interest notes listed.'}
                    </p>
                  )}
                </div>

              </div>

              {/* Right Column: Skills / Certs */}
              <div className="md:col-span-4 space-y-6">
                
                {/* Skills Container */}
                <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2">Skills</h4>
                  
                  {skills.length === 0 ? (
                    <p className="text-[11px] text-gray-400">No skills registered.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill, index) => (
                        <span 
                          key={index}
                          className="bg-[#604058]/5 border border-[#604058]/10 text-[#604058] font-semibold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1"
                        >
                          {skill}
                          {canEditDetails && (
                            <button
                              type="button"
                              onClick={() => setSkills(skills.filter(s => s !== skill))}
                              className="hover:bg-red-100 hover:text-red-600 rounded-full w-3.5 h-3.5 flex items-center justify-center text-[8px]"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  {canEditDetails && (
                    <form onSubmit={handleAddSkill} className="flex gap-1.5 mt-2">
                      <input
                        type="text"
                        placeholder="Add skill..."
                        className="px-2 py-1 text-xs border border-gray-300 rounded-lg bg-white outline-none flex-1 focus:border-[#604058]"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="px-2 py-1 bg-[#604058] hover:bg-[#4d3346] text-white rounded-lg flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>

                {/* Certifications Container */}
                <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2">Certifications</h4>
                  
                  {certifications.length === 0 ? (
                    <p className="text-[11px] text-gray-400">No certifications registered.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-gray-700 list-disc list-inside">
                      {certifications.map((cert, index) => (
                        <li key={index} className="flex justify-between items-center text-gray-600 leading-tight">
                          <span className="truncate pr-1">• {cert}</span>
                          {canEditDetails && (
                            <button
                              type="button"
                              onClick={() => setCertifications(certifications.filter(c => c !== cert))}
                              className="text-red-500 hover:underline text-[10px]"
                            >
                              Remove
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {canEditDetails && (
                    <form onSubmit={handleAddCert} className="flex gap-1.5 mt-2">
                      <input
                        type="text"
                        placeholder="Add certificate..."
                        className="px-2 py-1 text-xs border border-gray-300 rounded-lg bg-white outline-none flex-1 focus:border-[#604058]"
                        value={newCert}
                        onChange={(e) => setNewCert(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="px-2 py-1 bg-[#604058] hover:bg-[#4d3346] text-white rounded-lg flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: PRIVATE INFO */}
          {activeTab === 'private' && (
            <div className="grid md:grid-cols-2 gap-6 text-xs font-medium animate-fadeIn">
              
              {/* Left Column: Personal details */}
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    disabled={!canEditDetails}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Residing Address
                  </label>
                  <textarea
                    rows={2}
                    disabled={!canEditDetails}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] resize-none"
                    value={residingAddress}
                    onChange={(e) => setResidingAddress(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Nationality
                  </label>
                  <input
                    type="text"
                    disabled={!canEditDetails}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Personal Email
                  </label>
                  <input
                    type="email"
                    disabled={!canEditDetails}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Gender
                    </label>
                    <select
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Marital Status
                    </label>
                    <select
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                      value={maritalStatus}
                      onChange={(e) => setMaritalStatus(e.target.value)}
                    >
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Date of Joining
                  </label>
                  <input
                    type="text"
                    disabled
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-500 focus:outline-none font-semibold"
                    value={`${employee.yearOfJoining}-08-01`}
                  />
                </div>
              </div>

              {/* Right Column: Bank Details & Identifiers */}
              <div className="space-y-3.5">
                <div className="p-4 border border-gray-200 rounded-xl bg-slate-50/50 space-y-3.5">
                  <h4 className="text-[11px] font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-1.5">Bank Details</h4>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] font-mono"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058]"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] font-mono"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      PAN No
                    </label>
                    <input
                      type="text"
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] font-mono"
                      value={panNo}
                      onChange={(e) => setPanNo(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      UAN NO
                    </label>
                    <input
                      type="text"
                      disabled={!canEditDetails}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] font-mono"
                      value={uanNo}
                      onChange={(e) => setUanNo(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Emp Code
                  </label>
                  <input
                    type="text"
                    disabled={!isHR}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:border-[#604058] font-mono"
                    value={empCode}
                    onChange={(e) => setEmpCode(e.target.value)}
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: SALARY INFO */}
          {activeTab === 'salary' && (isHR || isOwnProfile) && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Inputs Toolbar */}
              <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-bold text-gray-700">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase mb-1">Month Wage (₹)</label>
                  <input
                    type="number"
                    disabled={!isHR}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#604058] bg-white disabled:bg-gray-100 disabled:text-gray-500 text-gray-800 font-mono"
                    value={monthWage}
                    onChange={(e) => setMonthWage(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase mb-1">Yearly Wage (₹)</label>
                  <div className="px-2.5 py-1.5 border border-gray-200 rounded-lg bg-gray-100 text-gray-500 font-mono">
                    {monthWage * 12}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase mb-1">Working Days/Week</label>
                  <input
                    type="number"
                    disabled={!isHR}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#604058] bg-white disabled:bg-gray-100 disabled:text-gray-500 text-gray-800 font-mono"
                    value={workingDays}
                    onChange={(e) => setWorkingDays(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase mb-1">Hours / Break Time</label>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="number"
                      disabled={!isHR}
                      className="w-16 px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#604058] bg-white disabled:bg-gray-100 disabled:text-gray-500 text-gray-800 font-mono"
                      value={workingHours}
                      onChange={(e) => setWorkingHours(Number(e.target.value))}
                    />
                    <span className="text-[10px] font-medium text-gray-400">hrs</span>
                    <span className="text-gray-300">|</span>
                    <input
                      type="number"
                      disabled={!isHR}
                      className="w-16 px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#604058] bg-white disabled:bg-gray-100 disabled:text-gray-500 text-gray-800 font-mono"
                      value={breakTime}
                      onChange={(e) => setBreakTime(Number(e.target.value))}
                    />
                    <span className="text-[10px] font-medium text-gray-400">hr</span>
                  </div>
                </div>
              </div>

              {/* Breakdown Components */}
              <div className="grid md:grid-cols-2 gap-8 text-xs font-semibold">
                
                {/* Left column: Earnings breakdown */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-150 pb-2">Salary Components</h4>
                  
                  <div className="space-y-3 font-medium text-gray-600">
                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">Basic Salary</strong>
                        <span className="text-[10px] text-gray-400 font-normal">Define Basic salary from company cost compute it based on monthly wages</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-[#604058]">{basicSalary.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">50.00 % of wage</span>
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">House Rent Allowance (HRA)</strong>
                        <span className="text-[10px] text-gray-400 font-normal">HRA provided to employees 50% of the basic salary</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-gray-700">{hra.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">50.00 % of basic</span>
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">Standard Allowance</strong>
                        <span className="text-[10px] text-gray-400 font-normal">A standard allowance is a predetermined, fixed amount provided to employees</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-gray-700">{standardAllowance.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">Fixed</span>
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">Performance Bonus</strong>
                        <span className="text-[10px] text-gray-400 font-normal">Variable amount calculated as 8.33% of the basic salary</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-gray-700">{performanceBonus.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">8.33 % of wage</span>
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">Leave Travel Allowance (LTA)</strong>
                        <span className="text-[10px] text-gray-400 font-normal">LTA is paid by the company to cover travel expenses</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-gray-700">{lta.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">8.33 % of wage</span>
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="flex flex-col">
                        <strong className="text-gray-800">Fixed Allowance</strong>
                        <span className="text-[10px] text-gray-400 font-normal">Fixed allowance portion determined after deducting all other components</span>
                      </span>
                      <span className="text-right font-mono self-end">
                        <strong className="text-gray-700">{fixedAllowance.toFixed(2)} ₹</strong>
                        <span className="block text-[9px] text-gray-400">Remaining portion</span>
                      </span>
                    </div>
                  </div>

                </div>

                {/* Right column: Deductions / PF Contribution */}
                <div className="space-y-6">
                  
                  {/* PF contribution */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-150 pb-2">Provident Fund (PF) Contribution</h4>
                    
                    <div className="space-y-3 font-medium text-gray-600">
                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="flex flex-col">
                          <strong className="text-gray-800">Employee Contribution</strong>
                          <span className="text-[10px] text-gray-400 font-normal">PF is calculated based on the basic salary</span>
                        </span>
                        <span className="text-right font-mono self-end">
                          <strong className="text-gray-700">{pfEmployee.toFixed(2)} ₹</strong>
                          <span className="block text-[9px] text-gray-400">12.00 % of basic</span>
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="flex flex-col">
                          <strong className="text-gray-800">Employer Contribution</strong>
                          <span className="text-[10px] text-gray-400 font-normal">PF is calculated based on the basic salary</span>
                        </span>
                        <span className="text-right font-mono self-end">
                          <strong className="text-gray-700">{pfEmployer.toFixed(2)} ₹</strong>
                          <span className="block text-[9px] text-gray-400">12.00 % of basic</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tax Deductions */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-150 pb-2">Tax Deductions</h4>
                    
                    <div className="space-y-3 font-medium text-gray-600">
                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="flex flex-col">
                          <strong className="text-gray-800">Professional Tax</strong>
                          <span className="text-[10px] text-gray-400 font-normal">Professional Tax deducted from the Gross salary</span>
                        </span>
                        <span className="text-right font-mono self-end">
                          <strong className="text-gray-700">{professionalTax.toFixed(2)} ₹</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Attendance-Based Payslip Preview Card */}
                  <div className="mt-8 pt-6 border-t border-gray-150 space-y-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4.5 h-4.5 text-[#604058]" />
                      <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Attendance-Based Payslip Preview ({currMonthName} {currYear})</h4>
                    </div>

                    <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-bold text-gray-700">
                      <div className="bg-white border border-gray-150 rounded-lg p-3 space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">Scheduled Work Days</span>
                        <span className="text-sm font-extrabold text-gray-805 font-mono">{totalBusinessDays} Days</span>
                      </div>
                      <div className="bg-white border border-gray-150 rounded-lg p-3 space-y-1">
                        <span className="text-[10px] text-emerald-600 font-bold uppercase block">Days Present</span>
                        <span className="text-sm font-extrabold text-emerald-600 font-mono">+{daysPresent} Days</span>
                      </div>
                      <div className="bg-white border border-gray-150 rounded-lg p-3 space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block text-blue-600">Paid Leave Days</span>
                        <span className="text-sm font-extrabold text-blue-600 font-mono">+{leavesCount} Days</span>
                      </div>
                      <div className="bg-white border border-gray-150 rounded-lg p-3 space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block text-red-500">Unpaid / Missing Days</span>
                        <span className="text-sm font-extrabold text-red-550 font-mono">-{unpaidDays} Days</span>
                      </div>
                    </div>

                    <div className="bg-slate-100/50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="space-y-1 max-w-md text-left">
                        <div className="text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
                          <CalendarCheck className="w-4 h-4 text-emerald-600" />
                          <span>Net Payable Days: {netPayableDays} / {totalBusinessDays} Days</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal font-medium">
                          Missing attendance logs or unpaid leaves automatically reduce the payable salary calculation for the month.
                          Formula: <code>(Month Wage / Scheduled Days) * Net Payable Days</code>.
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Payable Salary Payout</span>
                        <span className="text-xl font-extrabold text-[#604058] font-mono">{payableSalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ₹</span>
                        {unpaidDays > 0 && (
                          <span className="text-[9px] text-red-500 font-bold block mt-1 flex items-center gap-0.5 justify-end">
                            <AlertTriangle className="w-3 h-3 text-red-500" />
                            Reduced by {((monthWage / totalBusinessDays) * unpaidDays).toFixed(2)} ₹ due to missing days
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Payslip Lock/Issue action buttons */}
                    {isHR && (
                      <div className="mt-4 pt-4 border-t border-slate-250 flex justify-end">
                        {issuedPayslips.some(slip => slip.month === currMonth && slip.year === currYear) ? (
                          <span className="px-3 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg select-none">
                            Payslip Issued & Locked
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleIssuePayslip}
                            className="px-3 py-1.5 bg-[#604058] hover:bg-[#4d3346] text-white text-[11px] font-bold rounded-lg transition-colors shadow-sm focus:outline-none"
                          >
                            Issue & Lock Payslip
                          </button>
                        )}
                      </div>
                    )}
                    {!isHR && issuedPayslips.some(slip => slip.month === currMonth && slip.year === currYear) && (
                      <div className="mt-4 pt-4 border-t border-slate-250 flex justify-end">
                        <span className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold rounded-lg select-none">
                          Payslip Issued & Released
                        </span>
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 4: SECURITY */}
          {activeTab === 'security' && isOwnProfile && (
            <div className="max-w-md space-y-4 text-xs font-semibold animate-fadeIn">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Lock className="w-4.5 h-4.5 text-[#604058]" />
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Change Account Password</h4>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={currPassword}
                    onChange={(e) => setCurrPassword(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] bg-white text-gray-850"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white rounded-lg transition-colors flex items-center gap-1 focus:outline-none mt-2"
                >
                  <Key className="w-3.5 h-3.5" />
                  UPDATE PASSWORD
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6 animate-fadeIn text-xs font-semibold">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-[#604058]" />
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Document Manager</h4>
                </div>
                {/* Upload File button */}
                {canEditDetails && (
                  <div>
                    <button
                      type="button"
                      onClick={() => document.getElementById('doc-upload-input')?.click()}
                      className="px-3 py-1.5 bg-[#604058] hover:bg-[#4d3346] text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      UPLOAD DOCUMENT
                    </button>
                    <input 
                      type="file"
                      id="doc-upload-input"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (loadEvent) => {
                            const newDoc = {
                              id: 'doc_' + Date.now(),
                              name: file.name,
                              fileUrl: loadEvent.target?.result as string,
                              uploadedAt: new Date().toLocaleDateString('en-GB')
                            };
                            setDocuments([...documents, newDoc]);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                )}
              </div>

              {documents.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-gray-250 rounded-xl text-gray-400 font-medium">
                  No documents uploaded yet. Upload transcripts, contracts, or IDs.
                </div>
              ) : (
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-[11px] text-left border-collapse border border-gray-200">
                    <thead className="bg-slate-50 text-gray-500 font-bold border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Document Name</th>
                        <th className="px-4 py-2.5 border-r border-b border-gray-200 bg-slate-50">Uploaded Date</th>
                        <th className="px-4 py-2.5 border-b border-gray-200 bg-slate-50 text-right pr-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white font-medium">
                      {documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/50 bg-white transition-colors">
                          <td className="px-4 py-3 border-r border-b border-gray-200 text-gray-900 font-bold">{doc.name}</td>
                          <td className="px-4 py-3 border-r border-b border-gray-200 text-gray-600 font-mono">{doc.uploadedAt}</td>
                          <td className="px-4 py-3 border-b border-gray-200 text-right pr-4">
                            <div className="inline-flex gap-2">
                              <a 
                                href={doc.fileUrl} 
                                download={doc.name}
                                className="text-sky-600 hover:underline font-bold"
                              >
                                Download
                              </a>
                              {canEditDetails && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDocuments(documents.filter(d => d.id !== doc.id));
                                  }}
                                  className="text-red-500 hover:text-red-750 font-bold ml-2"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
          {onDeleteEmployee && viewerRole === 'hr' && !isOwnProfile && (
            <button
              type="button"
              onClick={handleDeleteEmployee}
              className="mr-auto px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors focus:outline-none uppercase"
            >
              Delete Employee
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-bold rounded-lg transition-colors focus:outline-none"
          >
            Close
          </button>
          {onUpdateEmployee && canEditDetails && (
            <button
              onClick={handleSaveChanges}
              className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg transition-colors focus:outline-none"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default EmployeeDetailModal;
