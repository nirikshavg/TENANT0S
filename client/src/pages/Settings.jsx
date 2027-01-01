
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, RotateCcw } from "lucide-react";
import "./Settings.css";

const DEFAULT_SETTINGS = {
  timezone: "Asia/Kolkata",
  language: "en",
  dateFormat: "DD/MM/YYYY",
};

function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/tenant/settings",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load settings.");
        }

        setSettings({
          ...DEFAULT_SETTINGS,
          ...data.settings,
        });
      } catch (err) {
        setError(err.message || "Unable to load settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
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
        "http://localhost:5000/api/tenant/settings",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(settings),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save settings.");
      }

      setSettings({
        ...DEFAULT_SETTINGS,
        ...data.settings,
      });
      setMessage("Settings saved successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setMessage("");
    setError("");
  };

  if (loading) {
    return (
      <div className="settings-loading">
        Loading workspace settings...
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">WORKSPACE SETTINGS</span>
          <h1>Settings & Preferences</h1>
          <p>
            Manage your organization's regional and display preferences.
          </p>
        </div>

        <div className="settings-heading-icon">
          <SettingsIcon size={24} />
        </div>
      </div>

      <form onSubmit={handleSave}>
        <section className="settings-card">
          <div className="settings-card-heading">
            <div>
              <h2>Regional preferences</h2>
              <p>
                Configure how dates, language, and time are displayed.
              </p>
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="timezone">Timezone</label>
            <select
              id="timezone"
              value={settings.timezone}
              onChange={(event) =>
                handleChange("timezone", event.target.value)
              }
            >
              <option value="Asia/Kolkata">India (Asia/Kolkata)</option>
              <option value="Asia/Dubai">Dubai (Asia/Dubai)</option>
              <option value="Asia/Singapore">Singapore (Asia/Singapore)</option>
              <option value="Asia/Tokyo">Tokyo (Asia/Tokyo)</option>
              <option value="Europe/London">London (Europe/London)</option>
              <option value="Europe/Paris">Paris (Europe/Paris)</option>
              <option value="America/New_York">New York (America/New_York)</option>
              <option value="America/Los_Angeles">
                Los Angeles (America/Los_Angeles)
              </option>
              <option value="Australia/Sydney">Sydney (Australia/Sydney)</option>
              <option value="UTC">UTC</option>
            </select>
            <span>
              Determines the timezone used for workspace date and time settings.
            </span>
          </div>

          <div className="settings-field">
            <label htmlFor="language">Language</label>
            <select
              id="language"
              value={settings.language}
              onChange={(event) =>
                handleChange("language", event.target.value)
              }
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="kn">Kannada</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="es">Spanish</option>
            </select>
            <span>
              Select your preferred workspace language.
            </span>
          </div>

          <div className="settings-field">
            <label htmlFor="dateFormat">Date format</label>
            <select
              id="dateFormat"
              value={settings.dateFormat}
              onChange={(event) =>
                handleChange("dateFormat", event.target.value)
              }
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
            <span>
              Choose how dates should appear across your workspace.
            </span>
          </div>
        </section>

        <div className="settings-note">
          <strong>Note:</strong> These preferences are saved separately for
          each tenant organization.
        </div>

        {message && (
          <div className="settings-message success">{message}</div>
        )}

        {error && (
          <div className="settings-message error">{error}</div>
        )}

        <div className="settings-actions">
          <button
            type="button"
            className="settings-reset-button"
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            className="settings-save-button"
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
