
import { useState } from "react";
import "./SettingsPage.css";

const SETTINGS_STORAGE_KEY = "shopjoy-store-settings";

type StoreSettings = {
  storeName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  currency: string;
  country: string;
  timezone: string;
  maintenanceMode: boolean;
  guestBrowsing: boolean;
  orderNotifications: boolean;
  returnPolicy: string;
  shippingPolicy: string;
};

const defaultSettings: StoreSettings = {
  storeName: "ShopJoy",
  tagline: "Discover More. Love Every Find.",
  email: "",
  phone: "",
  whatsapp: "",
  currency: "INR",
  country: "India",
  timezone: "Asia/Kolkata",
  maintenanceMode: false,
  guestBrowsing: true,
  orderNotifications: true,
  returnPolicy: "",
  shippingPolicy: "",
};

function readSettings(): StoreSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return defaultSettings;

    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) {
      return defaultSettings;
    }

    const record = parsed as Record<string, unknown>;

    return {
      ...defaultSettings,
      ...Object.fromEntries(
        Object.entries(defaultSettings).map(([key, fallback]) => [
          key,
          typeof record[key] === typeof fallback ? record[key] : fallback,
        ])
      ),
    } as StoreSettings;
  } catch {
    return defaultSettings;
  }
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(readSettings);
  const [savedMessage, setSavedMessage] = useState("");

  function updateSetting<K extends keyof StoreSettings>(
    key: K,
    value: StoreSettings[K]
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSavedMessage("");
  }

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!settings.storeName.trim()) {
      window.alert("Please enter your store name.");
      return;
    }

    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      setSavedMessage("Your settings have been saved in this browser.");
    } catch {
      setSavedMessage("Unable to save settings. Please try again.");
    }
  }

  function resetSettings() {
    const confirmed = window.confirm(
      "Reset all settings to their default values?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    setSavedMessage("Default settings restored.");
  }

  return (
    <section className="settings-workspace">
      <div className="settings-toolbar">
        <div>
          <span className="settings-eyebrow">STORE CONFIGURATION</span>
          <h2>Settings</h2>
          <p>Manage your store identity, preferences and operating information.</p>
        </div>
        <span className="settings-preview-label">LOCAL PREVIEW</span>
      </div>

      <form onSubmit={saveSettings}>
        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-section-icon">✦</span>
            <div>
              <h3>Store identity</h3>
              <p>Your store's name and public brand information.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label>
              Store name
              <input
                value={settings.storeName}
                onChange={(event) => updateSetting("storeName", event.target.value)}
                required
              />
            </label>

            <label>
              Store tagline
              <input
                value={settings.tagline}
                onChange={(event) => updateSetting("tagline", event.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-section-icon">◎</span>
            <div>
              <h3>Contact information</h3>
              <p>Business contact details for future customer support.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label>
              Business email
              <input
                type="email"
                value={settings.email}
                onChange={(event) => updateSetting("email", event.target.value)}
                placeholder="hello@example.com"
              />
            </label>

            <label>
              Contact phone
              <input
                type="tel"
                value={settings.phone}
                onChange={(event) => updateSetting("phone", event.target.value)}
                placeholder="Enter business phone number"
              />
            </label>

            <label>
              WhatsApp number
              <input
                type="tel"
                value={settings.whatsapp}
                onChange={(event) => updateSetting("whatsapp", event.target.value)}
                placeholder="Add number with country code"
              />
            </label>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-section-icon">⌖</span>
            <div>
              <h3>Regional preferences</h3>
              <p>Set the default currency and regional configuration.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label>
              Currency
              <select
                value={settings.currency}
                onChange={(event) => updateSetting("currency", event.target.value)}
              >
                <option value="INR">INR — Indian Rupee</option>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
              </select>
            </label>

            <label>
              Country
              <input
                value={settings.country}
                onChange={(event) => updateSetting("country", event.target.value)}
              />
            </label>

            <label>
              Time zone
              <select
                value={settings.timezone}
                onChange={(event) => updateSetting("timezone", event.target.value)}
              >
                <option value="Asia/Kolkata">India — Kolkata</option>
                <option value="UTC">UTC</option>
                <option value="Europe/London">London</option>
                <option value="America/New_York">New York</option>
              </select>
            </label>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-section-icon">⚙</span>
            <div>
              <h3>Store preferences</h3>
              <p>Choose the intended behaviour of your future storefront.</p>
            </div>
          </div>

          <div className="settings-toggle-list">
            <label className="settings-toggle-row">
              <span>
                <strong>Maintenance mode</strong>
                <small>Intended to restrict public storefront access during maintenance.</small>
              </span>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(event) => updateSetting("maintenanceMode", event.target.checked)}
              />
            </label>

            <label className="settings-toggle-row">
              <span>
                <strong>Guest browsing</strong>
                <small>Allow visitors to browse without signing in.</small>
              </span>
              <input
                type="checkbox"
                checked={settings.guestBrowsing}
                onChange={(event) => updateSetting("guestBrowsing", event.target.checked)}
              />
            </label>

            <label className="settings-toggle-row">
              <span>
                <strong>Order notifications</strong>
                <small>Preference for future order notifications.</small>
              </span>
              <input
                type="checkbox"
                checked={settings.orderNotifications}
                onChange={(event) => updateSetting("orderNotifications", event.target.checked)}
              />
            </label>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-section-icon">▤</span>
            <div>
              <h3>Store policies</h3>
              <p>Draft your shipping and returns information for later publication.</p>
            </div>
          </div>

          <div className="settings-policy-fields">
            <label>
              Shipping policy draft
              <textarea
                value={settings.shippingPolicy}
                onChange={(event) => updateSetting("shippingPolicy", event.target.value)}
                rows={4}
                placeholder="Add shipping areas, estimated delivery and shipping charges..."
              />
            </label>

            <label>
              Return and refund policy draft
              <textarea
                value={settings.returnPolicy}
                onChange={(event) => updateSetting("returnPolicy", event.target.value)}
                rows={4}
                placeholder="Add return eligibility, timelines and refund conditions..."
              />
            </label>
          </div>
        </section>

        <div className="settings-save-bar">
          <button type="button" className="settings-reset" onClick={resetSettings}>
            Reset defaults
          </button>

          <div>
            {savedMessage && (
              <span className="settings-save-message" role="status">
                {savedMessage}
              </span>
            )}
            <button type="submit" className="settings-save-button">
              Save settings →
            </button>
          </div>
        </div>
      </form>

      <p className="settings-notice">
        Development preview: these settings are saved only in this browser.
        Maintenance mode, notifications, currency and policies do not yet
        control the live storefront or backend.
      </p>
    </section>
  );
}
