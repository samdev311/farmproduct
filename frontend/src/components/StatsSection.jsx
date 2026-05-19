import React from 'react';
import { DollarSign, Package, Truck, ArrowUpRight, TrendingUp } from 'lucide-react';

const StatsSection = ({ stats = {} }) => {
  const totalSales = stats.totalSales !== undefined ? stats.totalSales : 4250000;
  const totalStock = stats.totalStock !== undefined ? stats.totalStock : 128;
  const pendingDeliveries = stats.pendingDeliveries !== undefined ? stats.pendingDeliveries : 12;

  // Format currency: e.g. RWF 4,250,000
  const formatCurrency = (val) => {
    return `RWF ${val.toLocaleString()}`;
  };

  return (
    <div className="stats-grid">
      {/* 1. TOTAL SALES CARD */}
      <div className="stat-metric-card sales-theme">
        <div className="metric-header">
          <div className="metric-circle-icon">
            <DollarSign size={24} />
          </div>
          <span className="metric-label">TOTAL SALES</span>
        </div>
        <div className="metric-value-container">
          <h2 className="metric-value">{formatCurrency(totalSales)}</h2>
          <div className="metric-trend-badge green-trend">
            <ArrowUpRight size={14} />
            <span>+ 18.5% from last month</span>
          </div>
        </div>
        {/* SVG Graphic at bottom */}
        <div className="metric-footer-graphic">
          <svg viewBox="0 0 120 70" width="100%" height="70" className="metric-svg">
            {/* Coins illustration */}
            <g transform="translate(10, 0)">
              {/* Stack 1 */}
              <ellipse cx="25" cy="55" rx="18" ry="6" fill="#1b5e20" opacity="0.3" />
              <path d="M 7,45 A 18,6 0 0 0 43,45 L 43,55 A 18,6 0 0 1 7,55 Z" fill="#81c784" />
              <ellipse cx="25" cy="45" rx="18" ry="6" fill="#a5d6a7" />
              
              <path d="M 7,35 A 18,6 0 0 0 43,35 L 43,45 A 18,6 0 0 1 7,45 Z" fill="#4caf50" />
              <ellipse cx="25" cy="35" rx="18" ry="6" fill="#81c784" />
              
              <path d="M 7,25 A 18,6 0 0 0 43,25 L 43,35 A 18,6 0 0 1 7,35 Z" fill="#2e7d32" />
              <ellipse cx="25" cy="25" rx="18" ry="6" fill="#4caf50" />

              {/* Stack 2 */}
              <ellipse cx="55" cy="60" rx="18" ry="6" fill="#1b5e20" opacity="0.3" />
              <path d="M 37,50 A 18,6 0 0 0 73,50 L 73,60 A 18,6 0 0 1 37,60 Z" fill="#81c784" />
              <ellipse cx="55" cy="50" rx="18" ry="6" fill="#a5d6a7" />
              
              <path d="M 37,40 A 18,6 0 0 0 73,40 L 73,50 A 18,6 0 0 1 37,50 Z" fill="#4caf50" />
              <ellipse cx="55" cy="40" rx="18" ry="6" fill="#81c784" />
              
              <path d="M 37,30 A 18,6 0 0 0 73,30 L 73,40 A 18,6 0 0 1 37,40 Z" fill="#2e7d32" />
              <ellipse cx="55" cy="30" rx="18" ry="6" fill="#4caf50" />
              
              {/* Badge text on stack */}
              <rect x="75" y="40" width="32" height="16" rx="4" fill="#2e7d32" />
              <text x="91" y="52" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">RWF</text>
            </g>
          </svg>
        </div>
      </div>

      {/* 2. AVAILABLE PRODUCTS CARD */}
      <div className="stat-metric-card products-theme">
        <div className="metric-header">
          <div className="metric-circle-icon">
            <Package size={24} />
          </div>
          <span className="metric-label">AVAILABLE PRODUCTS</span>
        </div>
        <div className="metric-value-container">
          <h2 className="metric-value">{totalStock}</h2>
          <span className="metric-subtext">Products in stock</span>
        </div>
        {/* SVG Graphic at bottom */}
        <div className="metric-footer-graphic">
          <svg viewBox="0 0 120 70" width="100%" height="70" className="metric-svg">
            {/* Box Crate filled with Veggies */}
            <g transform="translate(25, 5)">
              {/* Crate back */}
              <rect x="5" y="25" width="60" height="30" rx="2" fill="#a07855" />
              {/* Green vegetables bulging out */}
              <circle cx="20" cy="20" r="12" fill="#43a047" />
              <circle cx="35" cy="16" r="14" fill="#2e7d32" />
              <circle cx="50" cy="22" r="11" fill="#4caf50" />
              {/* Carrots orange tips */}
              <polygon points="12,12 18,4 20,12" fill="#ff9800" />
              <polygon points="46,14 54,6 52,16" fill="#f57c00" />
              {/* Crate front details */}
              <rect x="5" y="28" width="60" height="27" fill="#8d6e63" />
              <rect x="5" y="34" width="60" height="4" fill="#5d4037" />
              <rect x="5" y="44" width="60" height="4" fill="#5d4037" />
              <line x1="15" y1="28" x2="15" y2="55" stroke="#3e2723" strokeWidth="2" />
              <line x1="55" y1="28" x2="55" y2="55" stroke="#3e2723" strokeWidth="2" />
            </g>
          </svg>
        </div>
      </div>

      {/* 3. PENDING DELIVERIES CARD */}
      <div className="stat-metric-card deliveries-theme">
        <div className="metric-header">
          <div className="metric-circle-icon">
            <Truck size={24} />
          </div>
          <span className="metric-label">PENDING DELIVERIES</span>
        </div>
        <div className="metric-value-container">
          <h2 className="metric-value">{pendingDeliveries}</h2>
          <span className="metric-subtext">Awaiting delivery</span>
        </div>
        {/* SVG Graphic at bottom */}
        <div className="metric-footer-graphic">
          <svg viewBox="0 0 120 70" width="100%" height="70" className="metric-svg">
            {/* Delivery truck illustration */}
            <g transform="translate(15, 5)">
              {/* Truck body */}
              <rect x="5" y="15" width="50" height="30" rx="3" fill="#ff7043" />
              <path d="M 55,20 L 75,20 L 75,33 L 70,45 L 55,45 Z" fill="#ff8a65" />
              <rect x="57" y="24" width="12" height="10" rx="1" fill="#e0f7fa" />
              {/* Truck bumper */}
              <rect x="70" y="42" width="8" height="4" fill="#b0bec5" />
              {/* Wheels */}
              <circle cx="20" cy="46" r="8" fill="#37474f" />
              <circle cx="20" cy="46" r="3" fill="#cfd8dc" />
              <circle cx="60" cy="46" r="8" fill="#37474f" />
              <circle cx="60" cy="46" r="3" fill="#cfd8dc" />
              {/* Box items loaded behind */}
              <rect x="-8" y="22" width="12" height="12" fill="#d7ccc8" stroke="#a1887f" strokeWidth="1" />
              <rect x="-4" y="30" width="12" height="12" fill="#bcaaa4" stroke="#8d6e63" strokeWidth="1" />
            </g>
          </svg>
        </div>
      </div>

      <style>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        @media (max-width: 992px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }

        .stat-metric-card {
          background-color: #ffffff;
          border-radius: 20px;
          border: 1px solid var(--border-color);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-sm);
          position: relative;
          overflow: hidden;
          transition: var(--transition);
        }
        .stat-metric-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
        }

        .metric-header {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 1.25rem;
        }

        .metric-circle-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .metric-label {
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 1px;
          color: var(--text-secondary);
        }

        .metric-value-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 1rem;
        }

        .metric-value {
          font-size: 2.1rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.1;
        }

        .metric-subtext {
          font-size: 0.9rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .metric-trend-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 700;
          align-self: flex-start;
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          margin-top: 0.25rem;
        }

        .green-trend {
          background-color: rgba(16, 185, 129, 0.1);
          color: var(--success);
        }

        .metric-footer-graphic {
          align-self: flex-end;
          width: 100%;
          max-width: 140px;
          height: 70px;
          margin-top: auto;
          display: flex;
          align-items: flex-end;
        }

        .metric-svg {
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.06));
        }

        /* Themes matching colors in the printout */
        .sales-theme .metric-circle-icon {
          background-color: rgba(76, 175, 80, 0.12);
          color: var(--coop-green-light);
        }
        .sales-theme {
          border-top: 4px solid var(--coop-green-light);
        }

        .products-theme .metric-circle-icon {
          background-color: rgba(33, 150, 243, 0.12);
          color: var(--info);
        }
        .products-theme {
          border-top: 4px solid var(--info);
        }

        .deliveries-theme .metric-circle-icon {
          background-color: rgba(255, 152, 0, 0.12);
          color: var(--warning);
        }
        .deliveries-theme {
          border-top: 4px solid var(--warning);
        }
      `}</style>
    </div>
  );
};

export default StatsSection;
