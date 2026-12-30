
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import "./Members.css";

const API = "http://localhost:5000/api/tenant";

function Members() {
  const [members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    email: "",
    password: "",
    roleId: "",
  };

  const [form, setForm] = useState(emptyForm);

  const request = async (url, options = {}) => {
    const response = await fetch(`${API}${url}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [userData, roleData] = await Promise.all([
        request("/users"),
        request("/roles"),
      ]);

      setMembers(userData.users || []);
      setRoles(roleData.roles || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      loadData();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [loadData]);

  const openAddForm = () => {
    setEditingMember(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (member) => {
    setEditingMember(member);

    setForm({
      name: member.name,
      email: member.email,
      password: "",
      roleId: member.roleId?._id || member.roleId || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingMember(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      if (editingMember) {
        await request(`/users/${editingMember._id}`, {
          method: "PUT",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            roleId: form.roleId,
          }),
        });
      } else {
        await request("/users", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    const nextStatus =
      member.status === "active" ? "inactive" : "active";

    if (
      !window.confirm(
        `Are you sure you want to ${nextStatus === "active" ? "activate" : "deactivate"} ${member.name}?`
      )
    ) {
      return;
    }

    try {
      setError("");

      await request(`/users/${member._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const getRoleName = (member) => {
    const roleId = member.roleId?._id || member.roleId;
    const role = roles.find((item) => item._id === roleId);

    return role?.name || "Unknown";
  };

  const filteredMembers = members.filter((member) => {
    const query = search.toLowerCase();

    return (
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      getRoleName(member).toLowerCase().includes(query)
    );
  });

  const activeCount = members.filter(
    (member) => member.status === "active"
  ).length;

  const inactiveCount = members.length - activeCount;

  if (loading) {
    return <div className="members-loading">Loading members...</div>;
  }

  return (
    <div className="members-page">
      <div className="members-header">
        <div>
          <span className="members-eyebrow">TEAM MANAGEMENT</span>
          <h1>Members</h1>
          <p>Manage your organization's team and access.</p>
        </div>

        <button className="members-add-btn" onClick={openAddForm}>
          <UserPlus size={17} />
          Add member
        </button>
      </div>

      {error && (
        <div className="members-error">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="members-stats">
        <div className="members-stat-card">
          <Users size={20} />
          <span>Total members</span>
          <strong>{members.length}</strong>
        </div>

        <div className="members-stat-card">
          <UserCheck size={20} />
          <span>Active members</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="members-stat-card">
          <UserX size={20} />
          <span>Inactive members</span>
          <strong>{inactiveCount}</strong>
        </div>
      </div>

      <div className="members-content">
        <div className="members-toolbar">
          <h2>All members</h2>

          <div className="members-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="members-table-wrapper">
          <table className="members-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((member) => (
                <tr key={member._id}>
                  <td>
                    <div className="member-info">
                      <div className="member-avatar">
                        {member.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <span>{member.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="member-role">
                      {getRoleName(member)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`member-status ${member.status}`}
                    >
                      {member.status}
                    </span>
                  </td>

                  <td>
                    {new Date(member.createdAt).toLocaleDateString()}
                  </td>

                  <td>
                    <div className="member-actions">
                      <button
                        title="Edit member"
                        onClick={() => openEditForm(member)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title={
                          member.status === "active"
                            ? "Deactivate member"
                            : "Activate member"
                        }
                        onClick={() => toggleStatus(member)}
                      >
                        {member.status === "active" ? (
                          <UserX size={16} />
                        ) : (
                          <UserCheck size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan="5" className="members-empty">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="members-modal-backdrop">
          <div className="members-modal">
            <div className="members-modal-header">
              <div>
                <h2>
                  {editingMember ? "Edit member" : "Add member"}
                </h2>
                <p>
                  {editingMember
                    ? "Update member details and role."
                    : "Add a new member to your organization."}
                </p>
              </div>

              <button onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Enter full name"
              />

              <label>Email address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="Enter email address"
              />

              {!editingMember && (
                <>
                  <label>Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        password: event.target.value,
                      })
                    }
                    placeholder="Minimum 8 characters"
                  />
                </>
              )}

              <label>Role</label>
              <select
                required
                value={form.roleId}
                onChange={(event) =>
                  setForm({ ...form, roleId: event.target.value })
                }
              >
                <option value="">Select a role</option>

                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.name}
                  </option>
                ))}
              </select>

              <div className="members-form-actions">
                <button
                  type="button"
                  className="members-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="members-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingMember
                      ? "Save changes"
                      : "Create member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Members;
