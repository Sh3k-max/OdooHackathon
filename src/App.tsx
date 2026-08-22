import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { LoginCard } from './components/LoginCard';
import { SignupCard } from './components/SignupCard';
import { ResetPasswordCard } from './components/ResetPasswordCard';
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

function App() {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'hr-portal' | 'employee-portal' | 'reset-password'>('landing');
  
  // Data States
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Session States
  const [session, setSession] = useState<{ role: 'hr' | 'employee'; id: string; name: string } | null>(null);
  const [employeeToReset, setEmployeeToReset] = useState<Employee | null>(null);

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

  const handleAddEmployee = (newEmployee: Employee) => {
    const updated = [...employees, newEmployee];
    setEmployees(updated);
    saveEmployees(updated);
  };

  const handleUpdateEmployee = (updatedEmployee: Employee) => {
    const updated = employees.map(emp => 
      emp.id === updatedEmployee.id ? updatedEmployee : emp
    );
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
    setSession(null);
    setEmployeeToReset(null);
    setView('login');
  };

  const isDashboard = view === 'hr-portal' || view === 'employee-portal';

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      {isDashboard && session ? (
        <Dashboard
          currentSession={session}
          companies={companies}
          employees={employees}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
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
              Back to Landing
            </button>
          )}

          <main className="w-full max-w-[420px] py-6 flex justify-center">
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
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
