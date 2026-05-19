import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users as CustomersIcon, 
  ShoppingCart, 
  Truck, 
  BarChart3, 
  UserCog, 
  Settings, 
  LogOut,
  Sprout
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'customers', label: 'Customers', icon: CustomersIcon },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  // Admin-only menu items
  if (user && user.role === 'Admin') {
    menuItems.push({ id: 'users', label: 'Users', icon: UserCog });
  }

  // Settings page available for all
  menuItems.push({ id: 'settings', label: 'Settings', icon: Settings });

  return (
    <aside className="coop-sidebar">
      {/* Sidebar Brand/Logo */}
      <div className="sidebar-brand">
        <div className="brand-logo-container">
          <Sprout size={24} className="brand-logo-icon" />
        </div>
        <div className="brand-text-container">
          <h2 className="brand-name-main">TWIHAZE MU BIRIBWA</h2>
          <p className="brand-name-sub">COOPERATIVE</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id} className="nav-item">
                <button
                  className={`nav-link-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={20} className="nav-icon" />
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar Footer (Logout) */}
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          <LogOut size={20} className="logout-icon" />
          <span className="logout-label">Logout</span>
        </button>
      </div>

      <style>{`
        .coop-sidebar {
          width: var(--sidebar-width);
          height: 100vh;
          background-color: var(--coop-green-dark);
          color: #ffffff;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 100;
          box-shadow: 4px 0 25px rgba(0, 0, 0, 0.15);
          border-right: 1px solid rgba(255, 255, 255, 0.05);
        }

        .sidebar-brand {
          padding: 2rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .brand-logo-container {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background-color: var(--coop-green-light);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(45, 90, 39, 0.2);
        }

        .brand-logo-icon {
          color: #ffffff;
        }

        .brand-text-container {
          display: flex;
          flex-direction: column;
        }

        .brand-name-main {
          font-size: 0.85rem;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #ffffff;
          line-height: 1.2;
        }

        .brand-name-sub {
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 2px;
          color: var(--text-light);
        }

        .sidebar-nav {
          flex: 1;
          padding: 2rem 1rem;
          overflow-y: auto;
        }

        .nav-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-link-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.85rem 1.25rem;
          background: none;
          border: none;
          border-radius: 12px;
          color: #b2cbb9;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          text-align: left;
        }

        .nav-link-btn:hover {
          background-color: rgba(255, 255, 255, 0.04);
          color: #ffffff;
        }

        .nav-link-btn.active {
          background-color: var(--coop-green-light);
          color: #ffffff;
          box-shadow: 0 4px 15px rgba(45, 90, 39, 0.3);
          font-weight: 700;
        }

        .nav-icon {
          transition: transform 0.2s;
        }
        .nav-link-btn:hover .nav-icon {
          transform: scale(1.05);
        }

        .sidebar-footer {
          padding: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.85rem 1.25rem;
          background: none;
          border: none;
          border-radius: 12px;
          color: #f7a4a4;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          text-align: left;
        }
        .logout-btn:hover {
          background-color: rgba(239, 68, 68, 0.1);
          color: #ffcdd2;
        }

        @media (max-width: 1024px) {
          .coop-sidebar {
            transform: translateX(-100%);
            transition: var(--transition);
          }
          .open .coop-sidebar {
            transform: translateX(0);
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
