
import { useCallback, useEffect, useState } from "react";
import {
  Layers3,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Archive,
  CheckCircle2,
} from "lucide-react";
import "./Workspaces.css";

const emptyForm = {
  name: "",
  description: "",
};

function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadWorkspaces = useCallback(async () => {
    try {
      const response = await fetch("/api/tenant/workspaces", {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load workspaces.");
      }

      setWorkspaces(data.workspaces || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load workspaces.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadWorkspaces();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadWorkspaces]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (workspace) => {
    setForm({
      name: workspace.name || "",
      description: workspace.description || "",
    });

    setEditingId(workspace._id);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Workspace name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const url = editingId
        ? `/api/tenant/workspaces/${editingId}`
        : "/api/tenant/workspaces";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save workspace.");
      }

      closeForm();
      setMessage(
        editingId
          ? "Workspace updated successfully."
          : "Workspace created successfully."
      );

      await loadWorkspaces();
    } catch (err) {
      setError(err.message || "Unable to save workspace.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (workspace) => {
    const newStatus =
      workspace.status === "active" ? "archived" : "active";

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/tenant/workspaces/${workspace._id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status.");
      }

      setMessage(`Workspace ${newStatus} successfully.`);
      await loadWorkspaces();
    } catch (err) {
      setError(err.message || "Unable to update workspace.");
    }
  };

  const handleDelete = async (workspace) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${workspace.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/tenant/workspaces/${workspace._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete workspace.");
      }

      setMessage("Workspace deleted successfully.");
      await loadWorkspaces();
    } catch (err) {
      setError(err.message || "Unable to delete workspace.");
    }
  };

  const filteredWorkspaces = workspaces.filter((workspace) => {
    const query = search.toLowerCase();

    return (
      workspace.name?.toLowerCase().includes(query) ||
      workspace.description?.toLowerCase().includes(query)
    );
  });

  const activeCount = workspaces.filter(
    (workspace) => workspace.status === "active"
  ).length;

  const archivedCount = workspaces.filter(
    (workspace) => workspace.status === "archived"
  ).length;

  if (loading) {
    return (
      <div className="workspaces-state">
        <RefreshCw size={20} className="workspaces-spinner" />
        <p>Loading workspaces...</p>
      </div>
    );
  }

  return (
    <div className="workspaces-page">
      <div className="workspaces-heading">
        <div>
          <div className="workspaces-eyebrow">
            <Layers3 size={15} />
            WORKSPACE MANAGEMENT
          </div>

          <h2>Workspaces</h2>

          <p>
            Create and manage the workspaces inside your organization.
          </p>
        </div>

        <button
          type="button"
          className="workspace-create-button"
          onClick={openCreateForm}
        >
          <Plus size={17} />
          Create workspace
        </button>
      </div>

      {error && (
        <div className="workspace-alert error">{error}</div>
      )}

      {message && (
        <div className="workspace-alert success">{message}</div>
      )}

      <div className="workspace-stats">
        <div className="workspace-stat-card">
          <div className="workspace-stat-icon">
            <Layers3 size={19} />
          </div>
          <span>Total workspaces</span>
          <strong>{workspaces.length}</strong>
        </div>

        <div className="workspace-stat-card">
          <div className="workspace-stat-icon">
            <CheckCircle2 size={19} />
          </div>
          <span>Active workspaces</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="workspace-stat-card">
          <div className="workspace-stat-icon">
            <Archive size={19} />
          </div>
          <span>Archived workspaces</span>
          <strong>{archivedCount}</strong>
        </div>
      </div>

      {showForm && (
        <div className="workspace-form-card">
          <div className="workspace-form-heading">
            <div>
              <h3>
                {editingId ? "Edit workspace" : "Create workspace"}
              </h3>
              <p>
                {editingId
                  ? "Update your workspace information."
                  : "Add a new workspace to your organization."}
              </p>
            </div>

            <button
              type="button"
              className="workspace-close-button"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="workspace-field">
              <span>Workspace name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Product Development"
                maxLength={100}
                required
              />
            </label>

            <label className="workspace-field">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe what this workspace is used for..."
                maxLength={500}
                rows={4}
              />
            </label>

            <div className="workspace-form-actions">
              <button
                type="button"
                className="workspace-cancel-button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="workspace-save-button"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="workspaces-spinner"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    {editingId ? "Save changes" : "Create workspace"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="workspace-list-card">
        <div className="workspace-list-heading">
          <div>
            <h3>All workspaces</h3>
            <p>Manage your organization's workspaces.</p>
          </div>

          <div className="workspace-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search workspaces..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="workspace-table-wrapper">
          <table className="workspace-table">
            <thead>
              <tr>
                <th>WORKSPACE</th>
                <th>CREATED BY</th>
                <th>CREATED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredWorkspaces.map((workspace) => (
                <tr key={workspace._id}>
                  <td>
                    <div className="workspace-name-cell">
                      <div className="workspace-row-icon">
                        <Layers3 size={18} />
                      </div>

                      <div>
                        <strong>{workspace.name}</strong>
                        <span>
                          {workspace.description || "No description"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    {workspace.createdBy?.name || "Unknown"}
                  </td>

                  <td>
                    {workspace.createdAt
                      ? new Date(
                          workspace.createdAt
                        ).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <span
                      className={`workspace-status ${
                        workspace.status === "active"
                          ? "active"
                          : "archived"
                      }`}
                    >
                      {workspace.status}
                    </span>
                  </td>

                  <td>
                    <div className="workspace-actions">
                      <button
                        type="button"
                        onClick={() => openEditForm(workspace)}
                        title="Edit workspace"
                        aria-label={`Edit ${workspace.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange(workspace)}
                        title={
                          workspace.status === "active"
                            ? "Archive workspace"
                            : "Activate workspace"
                        }
                        aria-label={`Change status of ${workspace.name}`}
                      >
                        <Archive size={16} />
                      </button>

                      <button
                        type="button"
                        className="workspace-delete-action"
                        onClick={() => handleDelete(workspace)}
                        title="Delete workspace"
                        aria-label={`Delete ${workspace.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredWorkspaces.length === 0 && (
                <tr>
                  <td colSpan="5">
                    <div className="workspace-empty">
                      <Layers3 size={28} />
                      <strong>
                        {search
                          ? "No matching workspaces"
                          : "No workspaces yet"}
                      </strong>
                      <p>
                        {search
                          ? "Try another search term."
                          : "Create your first workspace to get started."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Workspaces;
