
import { useEffect, useState } from "react";
import { Palette, Image as ImageIcon, Save, RotateCcw } from "lucide-react";
import "./Branding.css";

const DEFAULT_BRANDING = {
  logo: "",
  primaryColor: "#264741",
  secondaryColor: "#efeee5",
};

function Branding() {
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const applyColors = (primary, secondary) => {
    document.documentElement.style.setProperty(
      "--tenant-primary",
      primary
    );
    document.documentElement.style.setProperty(
      "--tenant-secondary",
      secondary
    );
  };

  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/tenant/current",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load branding.");
        }

        const currentBranding = {
          ...DEFAULT_BRANDING,
          ...(data.tenant?.branding || {}),
        };

        setBranding(currentBranding);
        applyColors(
          currentBranding.primaryColor,
          currentBranding.secondaryColor
        );
      } catch (err) {
        setError(err.message || "Unable to load branding.");
      } finally {
        setLoading(false);
      }
    };

    fetchBranding();
  }, []);

  const handleChange = (field, value) => {
    setBranding((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === "primaryColor") {
      applyColors(value, branding.secondaryColor);
    }

    if (field === "secondaryColor") {
      applyColors(branding.primaryColor, value);
    }

    setMessage("");
    setError("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/tenant/branding",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(branding),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save branding.");
      }

      const savedBranding = {
        ...DEFAULT_BRANDING,
        ...data.branding,
      };

      setBranding(savedBranding);
      applyColors(
        savedBranding.primaryColor,
        savedBranding.secondaryColor
      );

      setMessage("Branding settings saved successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setBranding(DEFAULT_BRANDING);
    applyColors(
      DEFAULT_BRANDING.primaryColor,
      DEFAULT_BRANDING.secondaryColor
    );
    setMessage("");
    setError("");
  };

  if (loading) {
    return (
      <div className="branding-loading">
        Loading branding settings...
      </div>
    );
  }

  return (
    <div className="branding-page">
      <div className="branding-heading">
        <div>
          <span className="branding-eyebrow">WORKSPACE SETTINGS</span>
          <h1>Branding & Customization</h1>
          <p>
            Personalize your workspace with your organization's
            colors and logo.
          </p>
        </div>
        <div className="branding-heading-icon">
          <Palette size={24} />
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="branding-layout">
          <section className="branding-card">
            <div className="branding-card-heading">
              <div className="branding-section-icon">
                <ImageIcon size={19} />
              </div>
              <div>
                <h2>Organization logo</h2>
                <p>Add a logo to represent your workspace.</p>
              </div>
            </div>

            <label className="branding-label" htmlFor="logo">
              Logo URL
            </label>
            <input
              id="logo"
              type="url"
              value={branding.logo}
              onChange={(event) =>
                handleChange("logo", event.target.value)
              }
              placeholder="https://example.com/logo.png"
            />
            <span className="branding-hint">
              Enter a publicly accessible image URL.
            </span>

            <div className="branding-logo-preview">
              {branding.logo ? (
                <img
                  src={branding.logo}
                  alt="Organization logo preview"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="branding-logo-placeholder">
                  <ImageIcon size={25} />
                  <span>No logo added</span>
                </div>
              )}
            </div>
          </section>

          <section className="branding-card">
            <div className="branding-card-heading">
              <div className="branding-section-icon">
                <Palette size={19} />
              </div>
              <div>
                <h2>Brand colors</h2>
                <p>Choose the colors used across your workspace.</p>
              </div>
            </div>

            <div className="branding-color-field">
              <div>
                <label htmlFor="primaryColor">
                  Primary color
                </label>
                <p>Used for your sidebar and main brand elements.</p>
              </div>
              <div className="branding-color-control">
                <input
                  id="primaryColor"
                  type="color"
                  value={branding.primaryColor}
                  onChange={(event) =>
                    handleChange("primaryColor", event.target.value)
                  }
                />
                <span>{branding.primaryColor.toUpperCase()}</span>
              </div>
            </div>

            <div className="branding-color-field">
              <div>
                <label htmlFor="secondaryColor">
                  Secondary color
                </label>
                <p>Used for workspace backgrounds and surfaces.</p>
              </div>
              <div className="branding-color-control">
                <input
                  id="secondaryColor"
                  type="color"
                  value={branding.secondaryColor}
                  onChange={(event) =>
                    handleChange("secondaryColor", event.target.value)
                  }
                />
                <span>{branding.secondaryColor.toUpperCase()}</span>
              </div>
            </div>
          </section>

          <section className="branding-card branding-preview-card">
            <div className="branding-card-heading">
              <div>
                <h2>Live preview</h2>
                <p>See how your selected colors look together.</p>
              </div>
            </div>

            <div
              className="branding-preview"
              style={{
                backgroundColor: branding.secondaryColor,
              }}
            >
              <div
                className="branding-preview-sidebar"
                style={{
                  backgroundColor: branding.primaryColor,
                }}
              >
                {branding.logo ? (
                  <img src={branding.logo} alt="Logo" />
                ) : (
                  <span className="branding-preview-mark">T</span>
                )}
                <span>TenantOS</span>
                <div className="branding-preview-nav active">
                  Dashboard
                </div>
                <div className="branding-preview-nav">Members</div>
                <div className="branding-preview-nav">Settings</div>
              </div>

              <div className="branding-preview-content">
                <span>OVERVIEW</span>
                <h3>Your workspace</h3>
                <div className="branding-preview-box">
                  <strong>Welcome back</strong>
                  <p>Your workspace is ready.</p>
                  <div
                    className="branding-preview-button"
                    style={{
                      backgroundColor: branding.primaryColor,
                    }}
                  >
                    Get started
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {message && (
          <div className="branding-message success">{message}</div>
        )}

        {error && (
          <div className="branding-message error">{error}</div>
        )}

        <div className="branding-actions">
          <button
            type="button"
            className="branding-reset-button"
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            Reset preview
          </button>

          <button
            type="submit"
            className="branding-save-button"
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Branding;
