import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Info, MapPin, User, ShieldAlert } from 'lucide-react';

const SettingsPanel = () => {
  const { user } = useAuth();
  const currentUser = user || { username: 'Admin', role: 'Admin', email: 'admin@twihaze.org' };

  return (
    <div className="settings-panel">
      <div className="settings-grid-layout">
        {/* Left column: Localization & Coop metadata */}
        <div className="card settings-card">
          <div className="card-header-with-icon">
            <MapPin className="text-green" size={20} />
            <h3 className="settings-card-title">Cooperative Geographic Profile</h3>
          </div>
          <div className="settings-card-body">
            <div className="coop-meta-row">
              <span className="meta-label">Cooperative Name:</span>
              <span className="meta-value font-bold">Twihaze Mu Biribwa Cooperative</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">Province:</span>
              <span className="meta-value">Northern Province</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">District:</span>
              <span className="meta-value">Rulindo District</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">Sector:</span>
              <span className="meta-value">Cyinzuzi Sector</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">Core Commodities:</span>
              <span className="meta-value font-semibold text-green">Maize, Potatoes, Red Beans</span>
            </div>
          </div>
        </div>

        {/* Right column: Current session information */}
        <div className="card settings-card">
          <div className="card-header-with-icon">
            <User className="text-green" size={20} />
            <h3 className="settings-card-title">Logged In Operator Session</h3>
          </div>
          <div className="settings-card-body">
            <div className="coop-meta-row">
              <span className="meta-label">Username Profile:</span>
              <span className="meta-value font-bold">{currentUser.username}</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">Email Register:</span>
              <span className="meta-value">{currentUser.email}</span>
            </div>
            <div className="coop-meta-row">
              <span className="meta-label">Access Level Rank:</span>
              <span className={`badge ${currentUser.role === 'Admin' ? 'badge-success' : 'badge-info'}`}>
                {currentUser.role}
              </span>
            </div>
          </div>
        </div>

        {/* System parameters card */}
        <div className="card settings-card full-width-card">
          <div className="card-header-with-icon">
            <Info className="text-green" size={20} />
            <h3 className="settings-card-title">Cooperative Digital System Information</h3>
          </div>
          <div className="settings-card-body">
            <p className="system-about-paragraph">
              This digital platform replaces the manual transaction booklets of Twihaze Mu Biribwa Cooperative, providing real-time data storage, invoice printing, delivery dispatch tracking, and analytics to satisfy the modern agricultural business workflows in Rwanda.
            </p>
            <div className="system-specs-grid">
              <div className="spec-badge">
                <span className="spec-label">API Architecture</span>
                <span className="spec-val">RESTful JSON</span>
              </div>
              <div className="spec-badge">
                <span className="spec-label">Database Management</span>
                <span className="spec-val">MySQL Relational</span>
              </div>
              <div className="spec-badge">
                <span className="spec-label">Frontend UI Engine</span>
                <span className="spec-val">ReactJS v19 & Vite</span>
              </div>
              <div className="spec-badge">
                <span className="spec-label">Security Hashing</span>
                <span className="spec-val">JWT & Bcrypt</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .settings-grid-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .full-width-card {
          grid-column: 1 / span 2;
        }

        @media (max-width: 768px) {
          .settings-grid-layout {
            grid-template-columns: 1fr;
          }
          .full-width-card {
            grid-column: 1;
          }
        }

        .card-header-with-icon {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.75rem;
        }

        .settings-card-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--coop-green-dark);
        }

        .coop-meta-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid #f1f5f2;
          font-size: 0.95rem;
        }
        .coop-meta-row:last-child {
          border-bottom: none;
        }

        .meta-label {
          color: var(--text-secondary);
          font-weight: 600;
        }

        .meta-value {
          color: var(--text-primary);
        }

        .system-about-paragraph {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .system-specs-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
        }

        @media (max-width: 992px) {
          .system-specs-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        .spec-badge {
          background-color: var(--bg-main);
          border: 1px solid var(--border-color);
          padding: 0.85rem;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.25rem;
        }

        .spec-label {
          font-size: 0.65rem;
          font-weight: 800;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .spec-val {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--coop-green-light);
        }

        .font-bold {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default SettingsPanel;
