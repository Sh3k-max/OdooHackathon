import React, { useState } from 'react';
import { X, UserPlus, Info, Check } from 'lucide-react';
import type { Employee, Company } from '../types';

import { buildLoginId, generateTempPassword, getEmployeeNameCode } from '../utils/storage';

interface NewEmployeeModalProps {
  company: Company;
  employees: Employee[];
  onClose: () => void;
  onAddEmployee: (employee: Employee) => void;
}

export const NewEmployeeModal: React.FC<NewEmployeeModalProps> = ({
  company,
  employees,
  onClose,
  onAddEmployee,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [joiningYear, setJoiningYear] = useState(new Date().getFullYear());
  const [status, setStatus] = useState<'present' | 'leave' | 'absent'>('absent');
  const [successCreds, setSuccessCreds] = useState<{ id: string; pass: string } | null>(null);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedPwd, setCopiedPwd] = useState(false);

  // Compute next serial number for this company + year
  const getNextSerial = (): number => {
    const matching = employees.filter(
      emp => emp.companyId === company.id && emp.yearOfJoining === Number(joiningYear)
    );
    return matching.length + 1;
  };

  const nextSerial = getNextSerial();
  const liveLoginId = buildLoginId(company.prefix, firstName, lastName, Number(joiningYear), nextSerial);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      alert('Please fill in both First Name and Last Name.');
      return;
    }

    if (!personalEmail.trim()) {
      alert('Please enter a Personal Email address for credentials delivery.');
      return;
    }

    const tempPassword = generateTempPassword();
    const newEmployee: Employee = {
      id: 'emp_' + Date.now(),
      loginId: liveLoginId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: `${firstName.trim().toLowerCase()}.${lastName.trim().toLowerCase()}@${company.name.toLowerCase().replace(/\s+/g, '')}.com`,
      personalEmail: personalEmail.trim(),
      phone: '9' + Math.floor(100000000 + Math.random() * 900000000),
      yearOfJoining: Number(joiningYear),
      serialNo: nextSerial,
      password: tempPassword,
      isTempPassword: true,
      companyId: company.id,
      status: status,
      attendanceStatus: 'checked_out', // Initially checked out
    };

    onAddEmployee(newEmployee);
    setSuccessCreds({ id: liveLoginId, pass: tempPassword });
  };

  const copyToClipboard = (text: string, type: 'id' | 'pwd') => {
    navigator.clipboard.writeText(text);
    if (type === 'id') {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1500);
    } else {
      setCopiedPwd(true);
      setTimeout(() => setCopiedPwd(false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100 animate-scaleIn text-left">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-1.5 font-bold text-gray-800 text-sm">
            <UserPlus className="w-4 h-4 text-[#604058]" />
            <span>Register New Employee</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        {!successCreds ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="firstName">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                  placeholder="e.g. Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="lastName">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                  placeholder="e.g. Smith"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="year">
                  Joining Year
                </label>
                <input
                  id="year"
                  type="number"
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                  value={joiningYear}
                  onChange={(e) => setJoiningYear(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="status">
                  Initial Status
                </label>
                <select
                  id="status"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-700"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                >
                  <option value="present">🟢 Present</option>
                  <option value="absent">🟡 Absent</option>
                  <option value="leave">📅 Leave</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="personalEmail">
                Personal Email (Credentials Delivery Address)
              </label>
              <input
                id="personalEmail"
                type="email"
                required
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-800"
                placeholder="e.g. employee.name@gmail.com"
                value={personalEmail}
                onChange={(e) => setPersonalEmail(e.target.value)}
              />
            </div>

            {/* Live ID preview */}
            {(firstName.trim() || lastName.trim()) && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-1 text-xs text-gray-600">
                <div className="flex items-center gap-1 font-semibold text-gray-700">
                  <Info className="w-3.5 h-3.5 text-[#604058]" />
                  <span>Calculated ID Preview:</span>
                </div>
                <div className="bg-white border border-gray-200 py-1.5 rounded text-center font-mono font-bold text-sm text-[#604058]">
                  {liveLoginId}
                </div>
                <div className="text-[9px] text-gray-400">
                  Formula: {company.prefix} (Company) + {getEmployeeNameCode(firstName, lastName) || 'XXXX'} (Names) + {joiningYear} (Year) + {String(nextSerial).padStart(4, '0')} (Serial)
                </div>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 border border-gray-200 text-gray-700 font-semibold text-xs rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs rounded-lg transition-colors"
              >
                Register Employee
              </button>
            </div>
          </form>
        ) : (
          /* Success Screen with Credentials Display */
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <Check className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-gray-900 text-sm">Employee Registered!</h3>
              <p className="text-xs text-gray-500">Copy these credentials for the employee to sign in.</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg text-xs font-mono text-left space-y-2 text-gray-700">
              <div className="flex justify-between items-center">
                <span>Login ID: <strong className="text-[#604058] font-bold">{successCreds.id}</strong></span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(successCreds.id, 'id')}
                  className="text-xs text-[#604058] hover:underline font-semibold flex items-center gap-0.5"
                >
                  {copiedId ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="flex justify-between items-center">
                <span>Temp Password: <strong className="text-gray-800 font-bold">{successCreds.pass}</strong></span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(successCreds.pass, 'pwd')}
                  className="text-xs text-[#604058] hover:underline font-semibold flex items-center gap-0.5"
                >
                  {copiedPwd ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs rounded-lg transition-colors"
            >
              Done & Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
export default NewEmployeeModal;
