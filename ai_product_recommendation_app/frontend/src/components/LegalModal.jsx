import React from 'react';

export default function LegalModal({ type, prefs, onPrefsChange, onClose }) {
  if (!type) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel legal-modal" onClick={event => event.stopPropagation()}>
        <div className="login-head">
          <h2>
            {type === 'privacy' && 'Privacy Policy'}
            {type === 'terms' && 'Terms of Service'}
            {type === 'preferences' && 'Manage Privacy Preferences'}
          </h2>
          <button onClick={onClose}>Close</button>
        </div>

        {type === 'privacy' && (
          <div className="legal-content">
            <p>We collect account, interaction, and preference data to provide better recommendations and secure access.</p>
            <p>Cookies and local storage are used for login sessions, wishlist persistence, cart continuity, and UI settings.</p>
            <p>Recommendation personalization uses your browsing, wishlist, and rating behavior to improve relevance.</p>
            <p>You can manage account privacy and personalization options anytime in the privacy preferences panel.</p>
          </div>
        )}

        {type === 'terms' && (
          <div className="legal-content">
            <p>Use the platform responsibly and do not misuse, scrape, or abuse service endpoints.</p>
            <p>All product content and recommendation outputs are for informational shopping assistance purposes.</p>
            <p>Account holders are responsible for their credentials and activities under their login session.</p>
            <p>Platform policies and terms can be updated to ensure legal and operational compliance.</p>
          </div>
        )}

        {type === 'preferences' && (
          <div className="legal-content">
            <label className="pref-item">
              <input
                type="checkbox"
                checked={prefs.cookies}
                onChange={event => onPrefsChange(prev => ({ ...prev, cookies: event.target.checked }))}
              />
              Enable Cookies
            </label>
            <label className="pref-item">
              <input
                type="checkbox"
                checked={prefs.personalization}
                onChange={event => onPrefsChange(prev => ({ ...prev, personalization: event.target.checked }))}
              />
              Enable Recommendation Personalization
            </label>
            <label className="pref-item">
              <input
                type="checkbox"
                checked={prefs.marketing}
                onChange={event => onPrefsChange(prev => ({ ...prev, marketing: event.target.checked }))}
              />
              Enable Marketing Preferences
            </label>
            <button className="primary" onClick={onClose}>Save Preferences</button>
          </div>
        )}
      </div>
    </div>
  );
}
