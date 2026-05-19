import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

// Sub panels
import DashboardPanel from './DashboardPanel';
import ProductsPanel from './ProductsPanel';
import CustomersPanel from './CustomersPanel';
import OrdersPanel from './OrdersPanel';
import DeliveriesPanel from './DeliveriesPanel';
import ReportsPanel from './ReportsPanel';
import UsersPanel from './UsersPanel';
import SettingsPanel from './SettingsPanel';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPanel />;
      case 'products':
        return <ProductsPanel />;
      case 'customers':
        return <CustomersPanel />;
      case 'orders':
        return <OrdersPanel />;
      case 'deliveries':
        return <DeliveriesPanel />;
      case 'reports':
        return <ReportsPanel />;
      case 'users':
        return <UsersPanel />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return <DashboardPanel />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <div className={`sidebar-container-mobile-wrapper ${mobileSidebarOpen ? 'open' : ''}`}>
        <Sidebar activeTab={activeTab} setActiveTab={(tab) => {
          setActiveTab(tab);
          setMobileSidebarOpen(false); // Close sidebar on mobile select
        }} />
        {/* Mobile backdrop */}
        {mobileSidebarOpen && (
          <div className="mobile-sidebar-backdrop" onClick={() => setMobileSidebarOpen(false)}></div>
        )}
      </div>

      {/* Main page content layout */}
      <div className="main-content">
        <Header activeTab={activeTab} toggleMobileSidebar={toggleMobileSidebar} />
        
        <main className="page-container">
          {renderActivePanel()}
        </main>
      </div>

      <style>{`
        .sidebar-container-mobile-wrapper {
          display: contents;
        }

        .mobile-sidebar-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(18, 41, 21, 0.4);
          z-index: 95;
          backdrop-filter: blur(2px);
          display: none;
        }

        @media (max-width: 1024px) {
          .sidebar-container-mobile-wrapper {
            display: block;
          }
          
          .mobile-sidebar-backdrop {
            display: block;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
