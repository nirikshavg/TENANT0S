
import { useCallback, useEffect, useState } from "react";
import { Building2, Save, RefreshCw } from "lucide-react";
import "./Organizations.css";

const emptyOrganization = {
  name: "",
  email: "",
  phone: "",
  website: "",
  industry: "",
  address: {
    street: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
  },
};

function Organizations() {
  const [organization, setOrganization] = useState(emptyOrganization);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch organization information.
  const loadOrganization = useCallback(async () => {
    try {
      const response = await fetch("/api/tenant/organization", {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load organization."
        );
      }

      setOrganization({
        ...emptyOrganization,
        ...data.organization,
        address: {
          ...emptyOrganization.address,
          ...(data.organization?.address || {}),
        },
      });

      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load organization when the component mounts.
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/tenant/organization", {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load organization.");
        }

        return data;
      })
      .then((data) => {
        setOrganization({
          ...emptyOrganization,
          ...data.organization,
          address: {
            ...emptyOrganization.address,
            ...(data.organization?.address || {}),
          },
        });
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Handle input changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name.startsWith("address.")) {
      const field = name.split(".")[1];

      setOrganization((previous) => ({
        ...previous,
        address: {
          ...previous.address,
          [field]: value,
        },
      }));

      return;
    }

    setOrganization((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save organization information.
  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/tenant/organization", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(organization),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save organization."
        );
      }

      setOrganization({
        ...emptyOrganization,
        ...data.organization,
        address: {
          ...emptyOrganization.address,
          ...(data.organization?.address || {}),
        },
      });

      setEditing(false);
      setMessage("Organization profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  };

  // Company information fields.
  const fields = [
    {
      label: "Organization name",
      name: "name",
      placeholder: "Your organization name",
    },
    {
      label: "Email address",
      name: "email",
      placeholder: "hello@company.com",
    },
    {
      label: "Phone number",
      name: "phone",
      placeholder: "+91 00000 00000",
    },
    {
      label: "Website",
      name: "website",
      placeholder: "https://company.com",
    },
    {
      label: "Industry",
      name: "industry",
      placeholder: "Technology",
    },
  ];

  // Loading screen.
  if (loading) {
    return (
      <div className="organization-state">
        Loading organization profile...
      </div>
    );
  }

  return (
    <div className="organization-page">

      {/* Page heading */}
      <div className="organization-heading">
        <div>
          <div className="organization-eyebrow">
            <Building2 size={15} />
            ORGANIZATION MANAGEMENT
          </div>

          <h2>Organization profile</h2>

          <p>
            Manage your company's information and contact details.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            className="organization-edit-button"
            onClick={() => {
              setEditing(true);
              setMessage("");
            }}
          >
            Edit profile
          </button>
        )}
      </div>

      {/* Notifications */}
      {error && (
        <div className="organization-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="organization-alert success">
          {message}
        </div>
      )}

      <form onSubmit={handleSave}>

        {/* Company information */}
        <section className="organization-card">
          <div className="organization-card-heading">
            <div className="organization-icon">
              <Building2 size={21} />
            </div>

            <div>
              <h3>Company information</h3>
              <p>Basic information about your organization.</p>
            </div>
          </div>

          <div className="organization-fields">
            {fields.map((field) => (
              <label
                className="organization-field"
                key={field.name}
              >
                <span>{field.label}</span>

                <input
                  type="text"
                  name={field.name}
                  value={organization[field.name] || ""}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  disabled={!editing}
                />
              </label>
            ))}
          </div>
        </section>

        {/* Business address */}
        <section className="organization-card">
          <div className="organization-card-heading">
            <div className="organization-icon">
              <Building2 size={21} />
            </div>

            <div>
              <h3>Business address</h3>
              <p>Your organization's registered address.</p>
            </div>
          </div>

          <div className="organization-fields">
            {[
              { label: "Street address", name: "street" },
              { label: "City", name: "city" },
              { label: "State", name: "state" },
              { label: "Country", name: "country" },
              { label: "Postal code", name: "postalCode" },
            ].map((field) => (
              <label
                className="organization-field"
                key={field.name}
              >
                <span>{field.label}</span>

                <input
                  type="text"
                  name={`address.${field.name}`}
                  value={organization.address?.[field.name] || ""}
                  onChange={handleChange}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  disabled={!editing}
                />
              </label>
            ))}
          </div>
        </section>

        {/* Save and cancel buttons */}
        {editing && (
          <div className="organization-form-actions">
            <button
              type="button"
              className="organization-cancel-button"
              onClick={() => {
                setEditing(false);
                loadOrganization();
              }}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="organization-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <RefreshCw
                    size={16}
                    className="organization-spinner"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save changes
                </>
              )}
            </button>
          </div>
        )}

      </form>
    </div>
  );
}

export default Organizations;
