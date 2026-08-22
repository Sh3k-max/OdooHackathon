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
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'hr-portal' | 'employee-portal' | 'reset-password'>('landing');
  
  // Data States
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Session States
  const [session, setSession] = useState<{ role: 'hr' | 'employee'; id: string; name: string } | null>(null);
  const [employeeToReset, setEmployeeToReset] = useState<Employee | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  // Initialize data & check session on mount
  useEffect(() => {
    seedInitialData();
    const localCompanies = getCompanies();
    const localEmployees = getEmployees();
    setCompanies(localCompanies);
    setEmployees(localEmployees);

    const initBackendSession = async () => {
      try {
        // Fetch fresh company & employee data from API
        const [apiCompanies, apiEmployees] = await Promise.all([
          companyAPI.getAll().catch(() => null),
          employeeAPI.getAll().catch(() => null),
        ]);

        if (apiCompanies && apiCompanies.length > 0) {
          setCompanies(apiCompanies);
          saveCompanies(apiCompanies);
        }

        if (apiEmployees && apiEmployees.length > 0) {
          setEmployees(apiEmployees);
          saveEmployees(apiEmployees);
        }

        // Verify active JWT token if available
        const meRes = await authAPI.getMe().catch(() => null);
        if (meRes && meRes.success && meRes.session) {
          setSession(meRes.session);
          setView(meRes.session.role === 'hr' ? 'hr-portal' : 'employee-portal');
        }
      } catch (err) {
        console.log('[App] Starting in standalone mode:', err);
      } finally {
        setIsLoadingSession(false);
      }
    };

    initBackendSession();
  }, []);

  const handleRegisterCompany = (newCompany: Company) => {
    const updated = [...companies, newCompany];
    setCompanies(updated);
    saveCompanies(updated);
  };

  const handleAddEmployee = async (newEmployee: Employee) => {
    try {
      await employeeAPI.create(newEmployee);
    } catch (err) {
      console.warn('[App.handleAddEmployee] API create fallback:', err);
    }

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
    authAPI.logout();
    setSession(null);
    setEmployeeToReset(null);
    setView('login');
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
