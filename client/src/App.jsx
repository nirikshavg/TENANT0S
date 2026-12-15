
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
  ArrowUpRight,
  MoreHorizontal,
  ChevronDown,
  CircleHelp,
  Layers3,
  Menu,
  X,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useTenant } from "./Context/TenantContext.jsx";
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

const organizations = [
  {
    name: "Acme Corporation",
    initials: "AC",
    domain: "acme.tenantos.com",
    plan: "Enterprise",
    users: 128,
    status: "Active",
  },
  {
    name: "Northstar Studio",
    initials: "NS",
    domain: "northstar.tenantos.com",
    plan: "Professional",
    users: 64,
    status: "Active",
  },
  {
    name: "Forma Labs",
    initials: "FL",
    domain: "forma.tenantos.com",
    plan: "Starter",
    users: 32,
    status: "Active",
  },
  {
    name: "Vertex Systems",
    initials: "VS",
    domain: "vertex.tenantos.com",
    plan: "Professional",
    users: 86,
    status: "Pending",
  },
];

function App() {
  const { tenant, loading, error } = useTenant();

  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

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

  const filteredOrganizations = organizations.filter((org) =>
    org.name.toLowerCase().includes(search.toLowerCase())
  );

  // Loading state.
  if (loading) {
    return (
      <div className="app-state">
        <p>Loading your workspace...</p>
      </div>
    );
  }

  // Error state.
  if (error || !tenant) {
    return (
      <div className="app-state">
        <h2>Workspace unavailable</h2>
        <p>{error || "Tenant could not be identified."}</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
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
            <div className="profile-avatar">NH</div>

            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Platform administrator</span>
            </div>

            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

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
                placeholder="Search anything..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search organizations"
              />

              <kbd>⌘ K</kbd>
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="topbar-avatar">NH</div>
          </div>
        </header>

        <div className="page-container">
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

            <button className="primary-button">
              <Plus size={17} />
              New organization
            </button>
          </section>

          <section className="metrics-grid">
            <MetricCard
              label="Total organizations"
              value="248"
              change="+12.8%"
              description="Compared to last month"
              icon={Building2}
            />

            <MetricCard
              label="Total members"
              value="12,840"
              change="+8.4%"
              description="Across all workspaces"
              icon={Users}
            />

            <MetricCard
              label="Active workspaces"
              value="196"
              change="+6.2%"
              description="Currently operational"
              icon={Layers3}
            />

            <MetricCard
              label="Platform health"
              value="99.98%"
              change="Operational"
              description="All systems running"
              icon={Activity}
              positive
            />
          </section>

          <section className="content-grid">
            <div className="panel organizations-panel">
              <div className="panel-header">
                <div>
                  <h2>Organizations</h2>
                  <p>A snapshot of your tenant ecosystem.</p>
                </div>

                <button className="text-button">
                  View all <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ORGANIZATION</th>
                      <th>PLAN</th>
                      <th>MEMBERS</th>
                      <th>STATUS</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOrganizations.map((org) => (
                      <tr key={org.name}>
                        <td>
                          <div className="organization-cell">
                            <div className="organization-avatar">
                              {org.initials}
                            </div>

                            <div>
                              <strong>{org.name}</strong>
                              <span>{org.domain}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="plan-label">{org.plan}</span>
                        </td>

                        <td>{org.users}</td>

                        <td>
                          <span
                            className={`status ${
                              org.status === "Active"
                                ? "status-active"
                                : "status-pending"
                            }`}
                          >
                            <span />
                            {org.status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="row-action"
                            aria-label={`More options for ${org.name}`}
                          >
                            <MoreHorizontal size={19} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredOrganizations.length === 0 && (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No matching organizations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="right-column">
              <div className="panel activity-panel">
                <div className="panel-header">
                  <div>
                    <h2>Platform activity</h2>
                    <p>Recent system events.</p>
                  </div>

                  <button
                    className="row-action"
                    aria-label="Activity options"
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </div>

                <div className="activity-list">
                  <ActivityItem
                    initials="AC"
                    title="New organization created"
                    subtitle="Acme Corporation"
                    time="12 minutes ago"
                  />

                  <ActivityItem
                    initials="JD"
                    title="Member invitation accepted"
                    subtitle="Jordan Davis · Northstar"
                    time="48 minutes ago"
                  />

                  <ActivityItem
                    initials="FL"
                    title="Workspace branding updated"
                    subtitle="Forma Labs"
                    time="2 hours ago"
                  />
                </div>

                <button className="activity-footer">
                  View activity history <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="health-card">
                <div className="health-top">
                  <div className="health-icon">
                    <ShieldCheck size={21} />
                  </div>

                  <span>ALL SYSTEMS NORMAL</span>
                </div>

                <h3>Everything is running smoothly.</h3>

                <p>
                  Your platform services are healthy and operating as expected.
                </p>

                <div className="health-indicator">
                  <span />
                  Operational status
                  <strong>Healthy</strong>
                </div>
              </div>
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 TenantOS. Built for modern businesses.</span>
            <span>Platform version 1.0.0</span>
          </footer>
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
        <span className={positive ? "positive-change" : "change-label"}>
          {change}
        </span>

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
