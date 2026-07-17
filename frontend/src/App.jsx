import React, { useEffect, useMemo, useState } from "react";

import LandingPage from "./components/LandingPage";
import Login from "./components/Login";
import PatientDashboard from "./components/PatientDashboard";
import HealthRecords from "./components/HealthRecords";
import SchemeAccess from "./components/SchemeAccess";
import DoctorPortal from "./components/DoctorPortal";
import AdminPortal from "./components/AdminPortal";
import { getAccount, clearSession } from "./utils/auth";

import "./styles/App.css";

const TABS = { DASHBOARD: "dashboard", RECORDS: "records", SCHEMES: "schemes" };
const ROLE_LABELS = { patient: "Patient", doctor: "Doctor / Hospital", admin: "Administrator" };

export default function App() {
  const [role, setRole] = useState(null);
  const [session, setSession] = useState(() => getAccount());
  const [activeTab, setActiveTab] = useState(TABS.DASHBOARD);

  useEffect(() => {
    if (!session) setActiveTab(TABS.DASHBOARD);
  }, [session]);

  const tabs = useMemo(
    () => [
      { id: TABS.DASHBOARD, label: "Dashboard" },
      { id: TABS.RECORDS, label: "Health Records" },
      { id: TABS.SCHEMES, label: "Welfare Schemes" },
    ],
    []
  );

  const handleLoginSuccess = (data) => {
    setSession({ ...data.account, patientId: data.patientId });
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setRole(null);
  };

  const renderPatientContent = () => {
    switch (activeTab) {
      case TABS.DASHBOARD: return <PatientDashboard patientId={session.patientId} />;
      case TABS.RECORDS: return <HealthRecords patientId={session.patientId} />;
      case TABS.SCHEMES: return <SchemeAccess patientId={session.patientId} />;
      default: return <PatientDashboard patientId={session.patientId} />;
    }
  };

  if (session) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <h1>HealthChain</h1>
          <div className="header-session">
            <span className="header-role-badge">{ROLE_LABELS[session.role]}</span>
            <span className="wallet-address">{session.fullName}</span>
            <button className="logout-button" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {session.role === "patient" ? (
          <>
            <nav className="app-nav">
              {tabs.map((tab) => (
                <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </nav>
            <main className="app-main">{renderPatientContent()}</main>
          </>
        ) : session.role === "doctor" ? (
          <main className="app-main"><DoctorPortal account={session} /></main>
        ) : (
          <main className="app-main"><AdminPortal /></main>
        )}
      </div>
    );
  }

  if (role) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <h1>HealthChain</h1>
          <button className="role-switch-link" onClick={() => setRole(null)}>← Choose a different role</button>
        </header>
        <div className="connect-prompt">
          <p className="connect-prompt-role">Signing in as {ROLE_LABELS[role]}</p>
          <Login role={role} onSuccess={handleLoginSuccess} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell app-shell--landing">
      <LandingPage onSelectRole={setRole} />
    </div>
  );
}