import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { LoginCard } from './components/LoginCard';
import { SignupCard } from './components/SignupCard';
import { ResetPasswordCard } from './components/ResetPasswordCard';
import { ForgotPasswordCard } from './components/ForgotPasswordCard';
import { Dashboard } from './components/Dashboard';
import { LandingPage } from './components/LandingPage';
import type { Company, Employee } from './types';
import {
  getCompanies,
  getEmployees,
  saveCompanies,
  saveEmployees,
  seedInitialData,
} from './utils/storage';
import { authAPI, employeeAPI, companyAPI } from './api/client';

function App() {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'hr-portal' | 'employee-portal' | 'reset-password' | 'forgot-password'>('landing');
  
  // Data States — start empty; only populate after login
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Session States
  const [session, setSession] = useState<{ role: 'hr' | 'employee'; id: string; name: string; companyId: string; companyName: string } | null>(null);
  const [employeeToReset, setEmployeeToReset] = useState<Employee | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [, setIsBackendAvailable] = useState(false);

  // Initialize data & check session on mount
  useEffect(() => {
    const initBackendSession = async () => {
      try {
        // Check if backend is alive first
        const healthy = await companyAPI.checkHealth().catch(() => false);
        setIsBackendAvailable(healthy);

        if (healthy) {
          // Backend is online — verify active JWT session only
          const meRes = await authAPI.getMe().catch(() => null);
          if (meRes && meRes.success && meRes.session) {
            // Valid session found — now fetch company-scoped data
            const [apiCompanies, apiEmployees] = await Promise.all([
              companyAPI.getAll().catch(() => null),
              employeeAPI.getAll().catch(() => null),
            ]);

            if (apiCompanies !== null) {
              setCompanies(apiCompanies);
              saveCompanies(apiCompanies);
            }

            // Always use API employee list (even empty []) — never fall back to stale localStorage
            if (apiEmployees !== null) {
              setEmployees(apiEmployees);
              saveEmployees(apiEmployees);
            }

            setSession({
              role: meRes.session.role,
              id: meRes.session.id,
              name: meRes.session.name,
              companyId: meRes.session.companyId,
              companyName: meRes.session.companyName,
            });
            setView(meRes.session.role === 'hr' ? 'hr-portal' : 'employee-portal');
          }
          // No valid session → show login, employees/companies stay empty
        } else {
          // Backend offline → use localStorage with seeded demo data as fallback
          seedInitialData();
          setCompanies(getCompanies());
          setEmployees(getEmployees());
        }
      } catch (err) {
        console.log('[App] Falling back to standalone mode:', err);
        seedInitialData();
        setCompanies(getCompanies());
        setEmployees(getEmployees());
      } finally {
        setIsLoadingSession(false);
      }
    };

    initBackendSession();
  }, []);

  /**
   * Called after a successful login to load this company's employees from the API.
   */
  const loadCompanyDataAfterLogin = async () => {
    try {
      const [apiCompanies, apiEmployees] = await Promise.all([
        companyAPI.getAll().catch(() => null),
        employeeAPI.getAll().catch(() => null),
      ]);
      if (apiCompanies !== null) {
        setCompanies(apiCompanies);
        saveCompanies(apiCompanies);
      }
      if (apiEmployees !== null) {
        setEmployees(apiEmployees);
        saveEmployees(apiEmployees);
      }
    } catch (err) {
      console.warn('[App] Failed to load company data after login:', err);
    }
  };

  const handleRegisterCompany = (newCompany: Company) => {
    const updated = [...companies, newCompany];
    setCompanies(updated);
    saveCompanies(updated);
  };

  const handleAddEmployee = async (newEmployee: Employee) => {
    // Try API create first
    let apiCreateSucceeded = false;
    try {
      const createRes = await employeeAPI.create(newEmployee);
      console.log('[App] Employee created via API:', createRes);
      apiCreateSucceeded = true;
    } catch (err) {
      console.warn('[App.handleAddEmployee] API create failed:', err);
    }

    // Always try to refresh from API (even if create failed, in case it partially succeeded)
    try {
      const fresh = await employeeAPI.getAll();
      console.log('[App] Refreshed employees from API:', fresh.length, 'employees, session companyId:', session?.companyId);
      if (fresh.length > 0 || apiCreateSucceeded) {
        setEmployees(fresh);
        saveEmployees(fresh);
        return;
      }
    } catch (err) {
      console.warn('[App.handleAddEmployee] API getAll failed:', err);
    }

    // Final local fallback
    console.log('[App] Using local fallback to add employee with companyId:', newEmployee.companyId);
    const updated = [...employees, newEmployee];
    setEmployees(updated);
    saveEmployees(updated);
  };

  const handleUpdateEmployee = async (updatedEmployee: Employee) => {
    try {
      await employeeAPI.update(updatedEmployee.id, updatedEmployee);
    } catch (err) {
      console.warn('[App.handleUpdateEmployee] API update fallback:', err);
    }

    const updated = employees.map(emp => 
      emp.id === updatedEmployee.id ? updatedEmployee : emp
    );
    setEmployees(updated);
    saveEmployees(updated);
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      await employeeAPI.delete(employeeId);
    } catch (err) {
      console.warn('[App.handleDeleteEmployee] API delete fallback:', err);
    }

    const updated = employees.filter(emp => emp.id !== employeeId);
    setEmployees(updated);
    saveEmployees(updated);
  };

  const handlePasswordChangeSuccess = async (updatedEmployee: Employee) => {
    // Set session first with the employee's companyId
    const empCompanyId = updatedEmployee.companyId || '';
    const company = companies.find(c => c.id === empCompanyId);
    
    setSession({
      role: 'employee',
      id: updatedEmployee.id,
      name: `${updatedEmployee.firstName} ${updatedEmployee.lastName}`,
      companyId: empCompanyId,
      companyName: company?.name || '',
    });
    
    // Load fresh company-scoped data from API (employees, companies)
    await loadCompanyDataAfterLogin();
    
    setEmployeeToReset(null);
    setView('employee-portal');
  };

  const handleLogOut = () => {
    authAPI.logout();
    setSession(null);
    setEmployeeToReset(null);
    // Clear employee/company list so next login starts fresh
    setEmployees([]);
    setCompanies([]);
    setView('landing');
  };

  const isDashboard = view === 'hr-portal' || view === 'employee-portal';

  if (isLoadingSession) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-[#604058] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-gray-500 font-semibold">Connecting to HRMS API...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      {isDashboard && session ? (
        <Dashboard
          currentSession={session}
          companies={companies}
          employees={employees}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteEmployee}
          onLogOut={handleLogOut}
        />
      ) : view === 'landing' ? (
        <LandingPage
          onStartNow={() => setView('signup')}
          onSignIn={() => setView('login')}
          onGoToDashboard={() => {
            if (session) {
              setView(session.role === 'hr' ? 'hr-portal' : 'employee-portal');
            }
          }}
          isLoggedIn={!!session}
        />
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center p-4 md:p-8 relative">
          {/* Page-level Back to Landing Button */}
          {(view === 'login' || view === 'signup') && (
            <button
              onClick={() => setView('landing')}
              className="absolute top-6 left-6 px-4 py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer z-50 border-none uppercase tracking-wider"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <main className="w-full max-w-[420px] py-6 flex justify-center">
            {view === 'login' && (
              <LoginCard
                onSwitchToSignup={() => setView('signup')}
                onSwitchToForgotPassword={() => setView('forgot-password')}
                onLoginSuccess={async (userSession) => {
                  // Clear stale data before loading fresh company-scoped data
                  setEmployees([]);
                  setCompanies([]);
                  await loadCompanyDataAfterLogin();
                  setSession({
                    role: userSession.role,
                    id: userSession.id,
                    name: userSession.name,
                    companyId: (userSession as any).companyId || '',
                    companyName: (userSession as any).companyName || '',
                  });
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

            {view === 'signup' && (
              <SignupCard
                onSwitchToLogin={() => setView('login')}
                onSignupSuccess={() => setView('login')}
                onRegisterCompany={handleRegisterCompany}
              />
            )}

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

            {view === 'forgot-password' && (
              <ForgotPasswordCard
                onCancel={() => setView('login')}
                onSuccess={() => {
                  setView('login');
                }}
              />
            )}
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
