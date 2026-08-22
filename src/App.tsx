import { useState, useEffect } from 'react';
import { LoginCard } from './components/LoginCard';
import { SignupCard } from './components/SignupCard';
import { ResetPasswordCard } from './components/ResetPasswordCard';
import type { Company, Employee } from './types';
import {
  getCompanies,
  getEmployees,
  saveCompanies,
  saveEmployees,
  seedInitialData,
  buildLoginId,
  generateTempPassword,
} from './utils/storage';
import { UserPlus, Users, Copy, Check, Info, ShieldCheck } from 'lucide-react';

function App() {
  const [view, setView] = useState<'login' | 'signup' | 'hr-portal' | 'employee-portal' | 'reset-password'>('login');
  
  // Data States
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Session States
  const [session, setSession] = useState<{ role: 'hr' | 'employee'; id: string; name: string } | null>(null);
  const [employeeToReset, setEmployeeToReset] = useState<Employee | null>(null);

  // HR Add Employee Form States
  const [empFirstName, setEmpFirstName] = useState('');
  const [empLastName, setEmpLastName] = useState('');
  const [empJoiningYear, setEmpJoiningYear] = useState(new Date().getFullYear());
  const [newEmployeeCredentials, setNewEmployeeCredentials] = useState<{ id: string; pass: string } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPwd, setCopiedPwd] = useState<string | null>(null);

  useEffect(() => {
    seedInitialData();
    setCompanies(getCompanies());
    setEmployees(getEmployees());
  }, []);

  const handleRegisterCompany = (newCompany: Company) => {
    const updated = [...companies, newCompany];
    setCompanies(updated);
    saveCompanies(updated);
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empFirstName.trim() || !empLastName.trim()) {
      alert('Please fill in First and Last Name.');
      return;
    }

    // Determine current company prefix (use first company as HR's active company or seed 'OI')
    const hrCompany = companies[0] || { id: 'demo-company-id', prefix: 'OI', name: 'Odoo India' };
    const prefix = hrCompany.prefix;

    // Calculate serial number for this company & year
    const matchingCount = employees.filter(
      (emp) => emp.companyId === hrCompany.id && emp.yearOfJoining === Number(empJoiningYear)
    ).length;
    const serial = matchingCount + 1;

    // Build ID and password
    const loginId = buildLoginId(prefix, empFirstName, empLastName, Number(empJoiningYear), serial);
    const tempPassword = generateTempPassword();

    const newEmployee: Employee = {
      id: 'emp_' + Date.now(),
      loginId: loginId,
      firstName: empFirstName.trim(),
      lastName: empLastName.trim(),
      email: `${empFirstName.trim().toLowerCase()}.${empLastName.trim().toLowerCase()}@${hrCompany.name.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: '9' + Math.floor(100000000 + Math.random() * 900000000),
      yearOfJoining: Number(empJoiningYear),
      serialNo: serial,
      password: tempPassword,
      isTempPassword: true,
      companyId: hrCompany.id,
    };

    const updated = [...employees, newEmployee];
    setEmployees(updated);
    saveEmployees(updated);

    // Save credentials to display success banner
    setNewEmployeeCredentials({ id: loginId, pass: tempPassword });

    // Clear form
    setEmpFirstName('');
    setEmpLastName('');
  };

  const handlePasswordChangeSuccess = (updatedEmployee: Employee) => {
    const updated = employees.map(emp => 
      emp.id === updatedEmployee.id ? updatedEmployee : emp
    );
    setEmployees(updated);
    saveEmployees(updated);
    
    setSession({
      role: 'employee',
      id: updatedEmployee.id,
      name: `${updatedEmployee.firstName} ${updatedEmployee.lastName}`,
    });
    setEmployeeToReset(null);
    setView('employee-portal');
  };

  const handleLogOut = () => {
    setSession(null);
    setEmployeeToReset(null);
    setNewEmployeeCredentials(null);
    setView('login');
  };

  const copyToClipboard = (text: string, type: 'id' | 'pwd') => {
    navigator.clipboard.writeText(text);
    if (type === 'id') {
      setCopiedId(text);
      setTimeout(() => setCopiedId(null), 1500);
    } else {
      setCopiedPwd(text);
      setTimeout(() => setCopiedPwd(null), 1500);
    }
  };

  // Live Login ID calculation for HR view
  const activeCompany = companies[0] || { id: 'demo-company-id', prefix: 'OI' };
  const nextSerial = employees.filter(
    (emp) => emp.companyId === activeCompany.id && emp.yearOfJoining === Number(empJoiningYear)
  ).length + 1;
  const liveLoginId = buildLoginId(activeCompany.prefix, empFirstName, empLastName, Number(empJoiningYear), nextSerial);

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col justify-between items-center p-4 md:p-8">
      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1024px] flex items-center justify-center py-6">
        
        {/* VIEW 1: Login Card */}
        {view === 'login' && (
          <LoginCard
            onSwitchToSignup={() => setView('signup')}
            onLoginSuccess={(userSession) => {
              setSession(userSession);
              setView(userSession.role === 'hr' ? 'hr-portal' : 'employee-portal');
            }}
            onRequirePasswordChange={(employee) => {
              setEmployeeToReset(employee);
              setView('reset-password');
            }}
            employees={employees}
            companies={companies}
          />
        )}

        {/* VIEW 2: Company Signup Card */}
        {view === 'signup' && (
          <SignupCard
            onSwitchToLogin={() => setView('login')}
            onSignupSuccess={() => setView('login')}
            onRegisterCompany={handleRegisterCompany}
          />
        )}

        {/* VIEW 3: Force Password Reset Card */}
        {view === 'reset-password' && employeeToReset && (
          <ResetPasswordCard
            employee={employeeToReset}
            onPasswordChangeSuccess={handlePasswordChangeSuccess}
            onCancel={() => {
              setEmployeeToReset(null);
              setView('login');
            }}
          />
        )}

        {/* VIEW 4: HR Portal (Simulating admin panel to manage employee database) */}
        {view === 'hr-portal' && session && (
          <div className="w-full grid md:grid-cols-12 gap-8 text-left">
            {/* Left: Add Employee Form */}
            <div className="md:col-span-5 bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <UserPlus className="w-5 h-5 text-[#604058]" />
                <h2 className="font-bold text-gray-900 text-sm tracking-tight">Register Employee</h2>
              </div>

              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                    placeholder="e.g. John"
                    value={empFirstName}
                    onChange={(e) => setEmpFirstName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                    placeholder="e.g. Doe"
                    value={empLastName}
                    onChange={(e) => setEmpLastName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Year of Joining
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058]"
                    value={empJoiningYear}
                    onChange={(e) => setEmpJoiningYear(Number(e.target.value))}
                  />
                </div>

                {/* ID Preview Box */}
                {(empFirstName.trim() || empLastName.trim()) && (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center gap-1 font-semibold text-gray-800">
                      <Info className="w-3.5 h-3.5 text-[#604058]" />
                      <span>Automatic ID Preview:</span>
                    </div>
                    <div className="bg-white px-2 py-1.5 rounded border border-gray-200 font-mono font-bold text-center tracking-wider text-sm text-[#604058]">
                      {liveLoginId}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Format: [OI] (Company) + [JODO] (Names) + [2026] (Year) + [{String(nextSerial).padStart(4, '0')}] (Serial)
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs tracking-wider rounded-lg transition-colors"
                >
                  CREATE EMPLOYEE
                </button>
              </form>

              {/* Success Credentials Banner */}
              {newEmployeeCredentials && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg space-y-2 text-xs text-emerald-800 animate-fadeIn">
                  <div className="font-bold flex items-center gap-1 text-emerald-900">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Employee Created Successfully!</span>
                  </div>
                  <p className="text-[11px]">Copy these credentials for testing employee sign-in:</p>
                  <div className="bg-white border border-emerald-100 p-2.5 rounded font-mono text-[11px] space-y-1 text-gray-700">
                    <div className="flex justify-between items-center">
                      <span>ID: {newEmployeeCredentials.id}</span>
                      <button
                        onClick={() => copyToClipboard(newEmployeeCredentials.id, 'id')}
                        className="text-[#604058] hover:underline"
                      >
                        {copiedId === newEmployeeCredentials.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Pass: {newEmployeeCredentials.pass}</span>
                      <button
                        onClick={() => copyToClipboard(newEmployeeCredentials.pass, 'pwd')}
                        className="text-[#604058] hover:underline"
                      >
                        {copiedPwd === newEmployeeCredentials.pass ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Active Employees List */}
            <div className="md:col-span-7 bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-4 flex flex-col justify-start">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#604058]" />
                  <h2 className="font-bold text-gray-900 text-sm tracking-tight">Active Employee Registry</h2>
                </div>
                <span className="text-[10px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                  Total: {employees.length}
                </span>
              </div>

              {employees.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-gray-200 rounded-lg text-gray-400 text-xs">
                  <span>No employees registered. Fill in the form on the left to add one.</span>
                </div>
              ) : (
                <div className="border border-gray-200 rounded-lg overflow-hidden max-h-[360px] overflow-y-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Login ID</th>
                        <th className="px-4 py-2.5">Password</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {employees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-gray-50/50">
                          <td className="px-4 py-3 font-semibold text-gray-800">{emp.firstName} {emp.lastName}</td>
                          <td className="px-4 py-3 font-mono text-[11px] text-gray-600">
                            <div className="flex items-center gap-1.5">
                              <span>{emp.loginId}</span>
                              <button
                                onClick={() => copyToClipboard(emp.loginId, 'id')}
                                className="text-gray-400 hover:text-gray-600 focus:outline-none"
                                title="Copy Login ID"
                              >
                                {copiedId === emp.loginId ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-gray-600">
                            <div className="flex items-center gap-1.5">
                              <span>{emp.password}</span>
                              <button
                                onClick={() => copyToClipboard(emp.password, 'pwd')}
                                className="text-gray-400 hover:text-gray-600 focus:outline-none"
                                title="Copy Password"
                              >
                                {copiedPwd === emp.password ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              emp.isTempPassword 
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            }`}>
                              {emp.isTempPassword ? 'Temp Pass' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 5: Employee Portal (Logged-in employee success view) */}
        {view === 'employee-portal' && session && (
          <div className="w-full max-w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-6 md:p-8 text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-bold text-gray-900">Welcome to DayFlow Portal</h1>
              <p className="text-xs text-gray-500">Employee database session connected successfully</p>
            </div>

            {/* Profile Info Details */}
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 text-left text-xs space-y-2">
              <div className="flex justify-between border-b border-gray-200/50 pb-2">
                <span className="text-gray-400">Employee Name:</span>
                <span className="font-semibold text-gray-800">{session.name}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200/50 pb-2">
                <span className="text-gray-400">Login ID:</span>
                <span className="font-mono font-bold text-[#604058]">{session.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Auth Status:</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-0.5">
                  <Check className="w-3.5 h-3.5" /> Secure Active
                </span>
              </div>
            </div>

            <button
              onClick={handleLogOut}
              className="w-full py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs rounded-lg transition-colors uppercase"
            >
              Sign Out Session
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
