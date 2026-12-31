
import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  LockKeyhole,
  Users,
  Check,
  AlertCircle,
} from "lucide-react";
import "./Roles.css";

const API = "http://localhost:5000/api/tenant/roles";

const permissionGroups = {
  Organizations: [
    "organizations.view",
    "organizations.create",
    "organizations.update",
    "organizations.delete",
  ],
  Workspaces: [
    "workspaces.view",
    "workspaces.create",
    "workspaces.update",
    "workspaces.delete",
  ],
  Members: [
    "members.view",
    "members.invite",
    "members.update",
    "members.remove",
  ],
  Roles: [
    "roles.view",
    "roles.create",
    "roles.update",
    "roles.delete",
    "roles.assign",
  ],
  Billing: ["billing.view", "billing.manage"],
  Settings: ["settings.view", "settings.update"],
  Activity: ["activity.view"],
};

const formatPermission = (permission) =>
  permission.split(".")[1].replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatRole = (name) =>
  name.charAt(0).toUpperCase() + name.slice(1);

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const request = async (url, options = {}) => {
    const response = await fetch(`${API}${url}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  const loadRoles = async () => {
    try {
      setError("");
      const data = await request("");
      setRoles(data.roles || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchInitialRoles = async () => {
      try {
        const data = await request("");
        if (!cancelled) {
          setRoles(data.roles || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialRoles();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredRoles = useMemo(
    () =>
      roles.filter((role) =>
        role.name.toLowerCase().includes(search.toLowerCase())
      ),
    [roles, search]
  );

  const systemCount = roles.filter((role) => role.isSystemRole).length;
  const customCount = roles.filter((role) => !role.isSystemRole).length;

  const openCreate = () => {
    setEditingRole(null);
    setName("");
    setDescription("");
    setPermissions([]);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditingRole(role);
    setName(role.name);
    setDescription(role.description || "");
    setPermissions(role.permissions || []);
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRole(null);
    setError("");
  };

  const togglePermission = (permission) => {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission]
    );
  };

  const toggleGroup = (groupPermissions) => {
    const allSelected = groupPermissions.every((permission) =>
      permissions.includes(permission)
    );

    setPermissions((current) =>
      allSelected
        ? current.filter((permission) => !groupPermissions.includes(permission))
        : [...new Set([...current, ...groupPermissions])]
    );
  };

  const saveRole = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter a role name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingRole) {
        await request(`/${editingRole._id}`, {
          method: "PUT",
          body: JSON.stringify({ description, permissions }),
        });
      } else {
        await request("", {
          method: "POST",
          body: JSON.stringify({ name, description, permissions }),
        });
      }

      await loadRoles();
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRole = async (role) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the "${formatRole(role.name)}" role?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await request(`/${role._id}`, { method: "DELETE" });
      await loadRoles();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="roles-page">
      <div className="roles-heading">
        <div>
          <span className="roles-eyebrow">ACCESS CONTROL</span>
          <h1>Roles & Permissions</h1>
          <p>Manage roles and control what members can access.</p>
        </div>

        <button className="roles-primary-btn" onClick={openCreate}>
          <Plus size={17} />
          Create role
        </button>
      </div>

      {error && !modalOpen && (
        <div className="roles-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="roles-stats">
        <div className="roles-stat-card">
          <div className="roles-stat-icon"><ShieldCheck /></div>
          <div><span>Total roles</span><strong>{roles.length}</strong></div>
        </div>
        <div className="roles-stat-card">
          <div className="roles-stat-icon"><LockKeyhole /></div>
          <div><span>System roles</span><strong>{systemCount}</strong></div>
        </div>
        <div className="roles-stat-card">
          <div className="roles-stat-icon"><Users /></div>
          <div><span>Custom roles</span><strong>{customCount}</strong></div>
        </div>
      </div>

      <div className="roles-toolbar">
        <div>
          <h2>All roles</h2>
          <p>Manage access levels for your organization.</p>
        </div>

        <div className="roles-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles..."
          />
        </div>
      </div>

      {loading ? (
        <div className="roles-empty">Loading roles...</div>
      ) : filteredRoles.length === 0 ? (
        <div className="roles-empty">No roles found.</div>
      ) : (
        <div className="roles-grid">
          {filteredRoles.map((role) => (
            <div className="role-card" key={role._id}>
              <div className="role-card-top">
                <div className="role-icon">
                  <ShieldCheck size={21} />
                </div>
                <span className={role.isSystemRole ? "role-badge system" : "role-badge custom"}>
                  {role.isSystemRole ? "System role" : "Custom role"}
                </span>
              </div>

              <h3>{formatRole(role.name)}</h3>
              <p className="role-description">
                {role.description || "No description provided."}
              </p>

              <div className="role-permission-count">
                <LockKeyhole size={15} />
                {role.permissions?.length || 0} permissions
              </div>

              <div className="role-card-actions">
                <button
                  onClick={() => openEdit(role)}
                  disabled={role.isSystemRole}
                  title={role.isSystemRole ? "System roles cannot be modified" : "Edit role"}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  className="role-delete-btn"
                  onClick={() => deleteRole(role)}
                  disabled={role.isSystemRole}
                  title={role.isSystemRole ? "System roles cannot be deleted" : "Delete role"}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="roles-modal-overlay">
          <form className="roles-modal" onSubmit={saveRole}>
            <div className="roles-modal-header">
              <div>
                <span className="roles-eyebrow">ACCESS MANAGEMENT</span>
                <h2>{editingRole ? "Edit role" : "Create custom role"}</h2>
                <p>Define the role and select its permissions.</p>
              </div>
              <button type="button" className="roles-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <div className="roles-form-fields">
              <label>
                Role name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Support"
                  disabled={!!editingRole}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this role can do..."
                  rows={3}
                />
              </label>
            </div>

            <div className="permissions-heading">
              <div>
                <h3>Permissions</h3>
                <p>Select the actions this role can perform.</p>
              </div>
              <span>{permissions.length} selected</span>
            </div>

            <div className="permissions-groups">
              {Object.entries(permissionGroups).map(([group, items]) => {
                const selected = items.every((item) =>
                  permissions.includes(item)
                );

                return (
                  <div className="permission-group" key={group}>
                    <div className="permission-group-header">
                      <h4>{group}</h4>
                      <button
                        type="button"
                        onClick={() => toggleGroup(items)}
                      >
                        {selected ? "Clear all" : "Select all"}
                      </button>
                    </div>

                    <div className="permission-options">
                      {items.map((permission) => (
                        <label className="permission-option" key={permission}>
                          <input
                            type="checkbox"
                            checked={permissions.includes(permission)}
                            onChange={() => togglePermission(permission)}
                          />
                          <span className="permission-check"><Check size={13} /></span>
                          {formatPermission(permission)}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="roles-error">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <div className="roles-modal-footer">
              <button type="button" className="roles-cancel-btn" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="roles-primary-btn" disabled={saving}>
                {saving ? "Saving..." : editingRole ? "Save changes" : "Create role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
