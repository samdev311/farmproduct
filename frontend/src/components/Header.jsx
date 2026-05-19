import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, Bell, User, ChevronDown, Calendar } from 'lucide-react';

const Header = ({ activeTab, toggleMobileSidebar }) => {
  const { user, logout } = () => {
    try {
      return useAuth();
    } catch {
      return { user: { username: 'Admin', role: 'Admin' }, logout: () => {} };
    }
  };
  
  const auth = useAuth();
  const currentUser = auth?.user || { username: 'Admin', role: 'Admin' };

  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Format current date: "May 19, 2026"
  const formatDate = () => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'products': return 'Products';
      case 'customers': return 'Customers';
      case 'orders': return 'Orders';
      case 'deliveries': return 'Deliveries';
      case 'reports': return 'Reports';
      case 'users': return 'Users';
      case 'settings': return 'Settings';
      default: return 'Farm Management';
    }
  };

  return (
    <header className="coop-header">
      <div className="header-top-row">
        {/* Left: Mobile Toggle & Hamburger */}
        <div className="header-left">
          <button className="mobile-menu-toggle" onClick={toggleMobileSidebar}>
            <Menu size={22} />
          </button>
        </div>

        {/* Right: Notifications & User Profile */}
        <div className="header-right">
          {/* Notifications */}
          <button className="header-action-btn notification-btn" onClick={() => alert('No new notifications')}>
            <Bell size={20} />
            <span className="notification-badge"></span>
          </button>

          {/* Vertical Separator */}
          <div className="header-vertical-divider"></div>

          {/* Profile Dropdown */}
          <div className="profile-dropdown-wrapper">
            <button className="profile-trigger-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
              <div className="profile-avatar-circle">
                <User size={18} />
              </div>
              <span className="profile-username">{currentUser.username}</span>
              <ChevronDown size={14} className={`profile-chevron ${dropdownOpen ? 'rotated' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="profile-dropdown-menu">
                <div className="dropdown-user-info">
                  <p className="dropdown-username">{currentUser.username}</p>
                  <p className="dropdown-role">{currentUser.role}</p>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-menu-item logout text-danger" onClick={auth?.logout || logout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Header Bottom Title & Date Bar */}
      <div className="header-bottom-bar">
        <h1 className="header-page-title">{getPageTitle()}</h1>
        
        {/* Date Display */}
        <div className="header-date-container">
          <Calendar size={16} className="date-icon" />
          <span className="date-text">{formatDate()}</span>
        </div>
      </div>

      <style>{`
        .coop-header {
          background-color: #ffffff;
          border-bottom: 1px solid var(--border-color);
          padding: 0 2.5rem;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          z-index: 90;
        }

        .header-top-row {
          height: var(--header-height);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left {
          display: flex;
          align-items: center;
        }

        .mobile-menu-toggle {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-primary);
          display: none;
          padding: 0.5rem;
          border-radius: 8px;
          transition: var(--transition);
        }
        .mobile-menu-toggle:hover {
          background-color: var(--bg-main);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .header-action-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-secondary);
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: var(--transition);
        }
        .header-action-btn:hover {
          background-color: var(--bg-main);
          color: var(--text-primary);
        }

        .notification-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          background-color: var(--danger);
          border-radius: 50%;
          border: 1.5px solid #ffffff;
        }

        .header-vertical-divider {
          width: 1px;
          height: 24px;
          background-color: var(--border-color);
        }

        .profile-dropdown-wrapper {
          position: relative;
        }

        .profile-trigger-btn {
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem;
          border-radius: 10px;
          transition: var(--transition);
        }
        .profile-trigger-btn:hover {
          background-color: var(--bg-main);
        }

        .profile-avatar-circle {
          width: 32px;
          height: 32px;
          background-color: #e8f5e9;
          color: var(--coop-green-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .profile-username {
          font-weight: 600;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .profile-chevron {
          color: var(--text-secondary);
          transition: transform 0.2s ease;
        }
        .profile-chevron.rotated {
          transform: rotate(180deg);
        }

        .profile-dropdown-menu {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background-color: #ffffff;
          border-radius: 12px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-lg);
          min-width: 200px;
          padding: 0.5rem;
          animation: slideUp 0.2s ease;
        }

        .dropdown-user-info {
          padding: 0.75rem 1rem;
        }

        .dropdown-username {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .dropdown-role {
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-weight: 600;
          margin-top: 0.1rem;
        }

        .dropdown-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 0.5rem 0;
        }

        .dropdown-menu-item {
          width: 100%;
          padding: 0.65rem 1rem;
          background: none;
          border: none;
          border-radius: 8px;
          text-align: left;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
        }
        .dropdown-menu-item:hover {
          background-color: var(--bg-main);
        }
        .dropdown-menu-item.logout:hover {
          background-color: #ffebee;
        }

        .header-bottom-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 0 1.5rem 0;
        }

        .header-page-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .header-date-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background-color: var(--bg-main);
          border-radius: 10px;
          border: 1px solid var(--border-color);
          font-weight: 600;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .date-icon {
          color: var(--coop-green-light);
        }

        @media (max-width: 1024px) {
          .mobile-menu-toggle {
            display: flex;
          }
          .coop-header {
            padding: 0 1.5rem;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;
