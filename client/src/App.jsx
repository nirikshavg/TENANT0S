
import {
  LayoutDashboard,
  Building2,
  Users,
  ShieldCheck,
  Palette,
  CreditCard,
  Activity,
  Settings,
  Search,
  Bell,
  Plus,
  ChevronDown,
  CircleHelp,
  Layers3,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useTenant } from "./context/TenantContext.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Organizations from "./pages/Organizations.jsx";
import Workspaces from "./pages/Workspaces.jsx";
import Members from "./pages/Members.jsx";
import Roles from "./pages/Roles.jsx";
import Branding from "./pages/Branding.jsx";
import SettingsPage from "./pages/Settings.jsx";
import "./App.css";


const navigation = [
  {
    title: "PLATFORM",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "Organizations", icon: Building2 },
      { label: "Workspaces", icon: Layers3 },
      { label: "Members", icon: Users },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Roles & Permissions", icon: ShieldCheck },
      { label: "Branding", icon: Palette },
      { label: "Usage & Billing", icon: CreditCard },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Activity Logs", icon: Activity },
      { label: "Settings", icon: Settings },
    ],
  },
];

function App() {
  const { tenant, loading, error } = useTenant();

  const {
    user,
    loading: authLoading,
    isAuthenticated,
    logout,
  } = useAuth();

  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");

  // Apply tenant-specific branding.
  useEffect(() => {
    if (tenant?.branding) {
      document.documentElement.style.setProperty(
        "--tenant-primary",
        tenant.branding.primaryColor || "#264741"
      );

      document.documentElement.style.setProperty(
        "--tenant-secondary",
        tenant.branding.secondaryColor || "#efeee5"
      );
    }

    if (tenant?.name) {
      document.title = `${tenant.name} | TenantOS`;
    }
  }, [tenant]);

  // Fetch records from the current tenant's database.
  useEffect(() => {
    if (!tenant?.slug || !isAuthenticated) return;

    const loadRecords = async () => {
      setRecordsLoading(true);
      setRecordsError("");

      try {
        const response = await fetch("/api/tenant/records", {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load tenant records."
          );
        }

        if (data.tenant !== tenant.slug) {
          throw new Error("Tenant verification failed.");
        }

        setRecords(data.records || []);
      } catch (err) {
        setRecordsError(
          err.message || "Unable to connect to tenant database."
        );
      } finally {
        setRecordsLoading(false);
      }
    };

    loadRecords();
  }, [tenant?.slug, isAuthenticated]);

  const filteredRecords = records.filter((record) => {
    const query = search.toLowerCase();

    return (
      record.title?.toLowerCase().includes(query) ||
      record.description?.toLowerCase().includes(query)
    );
  });

  // Show loading while tenant information is being fetched.
  if (loading) {
    return (
      <div className="app-state">
        <p>Loading your workspace...</p>
      </div>
    );
  }

  // Handle tenant identification errors.
  if (error || !tenant) {
    return (
      <div className="app-state">
        <h2>Workspace unavailable</h2>
        <p>{error || "Tenant could not be identified."}</p>
      </div>
    );
  }

  // Check the existing authentication session.
  if (authLoading) {
    return (
      <div className="app-state">
        <p>Checking your authentication...</p>
      </div>
    );
  }

  // Show the login page when the user is not authenticated.
  if (!isAuthenticated) {
    return <Login />;
  }

  // Generate profile initials from the authenticated user.
  const userInitials = (user?.name || user?.email || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Layers3 size={21} strokeWidth={2} />
          </div>

          <span>tenantos</span>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">
            {tenant.name.charAt(0).toUpperCase()}
          </div>

          <div className="workspace-info">
            <strong>{tenant.name}</strong>
            <span>{tenant.slug} workspace</span>
          </div>

          <ChevronDown size={16} />
        </div>

        <nav className="navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.title}>
              <p className="nav-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    className={`nav-item ${
                      activePage === item.label ? "active" : ""
                    }`}
                    onClick={() => {
                      setActivePage(item.label);
                      setSidebarOpen(false);
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="help-link">
            <CircleHelp size={18} />
            <span>Help & Support</span>
          </button>

          <div className="profile">
            <div className="profile-avatar">{userInitials}</div>

            <div className="profile-info">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email || "Signed in"}</span>
            </div>

            <button
              type="button"
              className="icon-button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Main content */}
      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            {tenant.name} <span>/</span> {activePage}
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search records..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search tenant records"
              />

              <kbd>⌘ K</kbd>
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="topbar-avatar">{userInitials}</div>
          </div>
        </header>

        <div className="page-container">
          {activePage === "Organizations" ? (
            <Organizations />
          ) : activePage === "Workspaces" ? (
            <Workspaces />
          ) : activePage === "Members" ? (
            <Members />
          ) : activePage === "Roles & Permissions" ? (
            <Roles />
          ) : activePage === "Branding" ? (
            <Branding />
          ) : activePage === "Settings" ? (
            <SettingsPage />
          ) : (
            <>
              {/* Overview heading */}
              <section className="welcome-section">
                <div>
                  <p className="eyebrow">
                    TENANT WORKSPACE · {tenant.slug.toUpperCase()}
                  </p>

                  <h1>{activePage}</h1>

                  <p className="welcome-description">
                    Your workspace, thoughtfully managed in one place.
                  </p>
                </div>

                <div className="primary-button">
                  <Plus size={17} />
                  {tenant.name}
                </div>
              </section>

              {/* Dashboard metrics */}
              <section className="metrics-grid">
                <MetricCard
                  label="Total tenant records"
                  value={recordsLoading ? "..." : records.length}
                  description="Stored in this workspace"
                  icon={Building2}
                />

                <MetricCard
                  label="Workspace"
                  value={tenant.name}
                  description={`Slug: ${tenant.slug}`}
                  icon={Layers3}
                />

                <MetricCard
                  label="Tenant status"
                  value={tenant.status}
                  description="Current workspace status"
                  icon={Users}
                />

                <MetricCard
                  label="Data isolation"
                  value="Active"
                  change="Verified tenant"
                  description="Tenant-specific database"
                  icon={ShieldCheck}
                  positive
                />
              </section>

              {/* Dashboard content */}
              <section className="content-grid">
                <div className="panel organizations-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Workspace records</h2>
                      <p>
                        Data belonging exclusively to {tenant.name}.
                      </p>
                    </div>

                    <span className="text-button">
                      {records.length} records
                    </span>
                  </div>

                  {recordsLoading ? (
                    <div className="empty-state">
                      Loading workspace records...
                    </div>
                  ) : recordsError ? (
                    <div className="empty-state">
                      {recordsError}
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>RECORD</th>
                            <th>DESCRIPTION</th>
                            <th>CREATED</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredRecords.map((record) => (
                            <tr key={record._id}>
                              <td>
                                <div className="organization-cell">
                                  <div className="organization-avatar">
                                    {record.title?.charAt(0).toUpperCase()}
                                  </div>

                                  <div>
                                    <strong>{record.title}</strong>
                                    <span>{tenant.slug}</span>
                                  </div>
                                </div>
                              </td>

                              <td>
                                {record.description || "No description"}
                              </td>

                              <td>
                                {record.createdAt
                                  ? new Date(
                                      record.createdAt
                                    ).toLocaleDateString()
                                  : "—"}
                              </td>
                            </tr>
                          ))}

                          {filteredRecords.length === 0 && (
                            <tr>
                              <td colSpan="3" className="empty-state">
                                {search
                                  ? "No matching records found."
                                  : "No records available for this workspace yet."}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="right-column">
                  <div className="panel activity-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Workspace information</h2>
                        <p>Current tenant details.</p>
                      </div>
                    </div>

                    <div className="activity-list">
                      <ActivityItem
                        initials={tenant.name.slice(0, 2).toUpperCase()}
                        title={tenant.name}
                        subtitle="Workspace name"
                        time="Current tenant"
                      />

                      <ActivityItem
                        initials="DB"
                        title="Dedicated tenant database"
                        subtitle={tenant.slug}
                        time="Database isolation enabled"
                      />

                      <ActivityItem
                        initials="BR"
                        title="Custom branding"
                        subtitle="Tenant-specific appearance"
                        time="Branding loaded"
                      />
                    </div>
                  </div>

                  <div className="health-card">
                    <div className="health-top">
                      <div className="health-icon">
                        <ShieldCheck size={21} />
                      </div>

                      <span>WORKSPACE STATUS</span>
                    </div>

                    <h3>Your workspace is ready.</h3>

                    <p>
                      Your tenant has its own database connection and
                      branding configuration.
                    </p>

                    <div className="health-indicator">
                      <span />
                      Database isolation
                      <strong>Active</strong>
                    </div>
                  </div>
                </div>
              </section>

              <footer className="page-footer">
                <span>© 2026 TenantOS. Built for modern businesses.</span>
                <span>Platform version 1.0.0</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  change,
  description,
  icon: Icon,
  positive = false,
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>

        <div className="metric-icon">
          <Icon size={18} strokeWidth={1.8} />
        </div>
      </div>

      <div className="metric-value">{value}</div>

      <div className="metric-bottom">
        {change && (
          <span className={positive ? "positive-change" : "change-label"}>
            {change}
          </span>
        )}

        <span>{description}</span>
      </div>
    </div>
  );
}

function ActivityItem({ initials, title, subtitle, time }) {
  return (
    <div className="activity-item">
      <div className="activity-avatar">{initials}</div>

      <div className="activity-info">
        <strong>{title}</strong>
        <span>{subtitle}</span>
        <small>{time}</small>
      </div>
    </div>
  );
}

export default App;
