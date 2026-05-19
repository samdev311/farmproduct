import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BarChart3, TrendingUp, Package, Truck, Printer, Loader, Sprout } from 'lucide-react';

const ReportsPanel = () => {
  const [stats, setStats] = useState({
    totalSales: 4250000,
    totalStock: 128,
    uniqueProducts: 3,
    pendingDeliveries: 12,
    customerCount: 3,
    orderCount: 3
  });
  const [monthlySales, setMonthlySales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReportData = async () => {
      try {
        const res = await api.getDashboardStats();
        if (res.success) {
          setStats(res.stats);
          setMonthlySales(res.monthlySales || []);
        }
      } catch (err) {
        console.error('Failed to load report metrics:', err);
        // Fallback dummy records
        setMonthlySales([
          { month: 'Jan', sales: 1200000, orders: 15 },
          { month: 'Feb', sales: 1800000, orders: 20 },
          { month: 'Mar', sales: 2500000, orders: 32 },
          { month: 'Apr', sales: 3100000, orders: 40 },
          { month: 'May', sales: 4250000, orders: 55 }
        ]);
      } finally {
        setLoading(false);
      }
    };
    loadReportData();
  }, []);

  const handlePrintReport = () => {
    const printContents = document.getElementById('report-printable-area').innerHTML;
    const originalContents = document.body.innerHTML;

    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader size={36} className="animate-spin text-green" />
        <p>Analyzing cooperative transactions...</p>
      </div>
    );
  }

  return (
    <div className="reports-panel">
      {/* Action Row */}
      <div className="action-bar-row">
        <h2 className="section-title">Cooperative Analytical Intelligence</h2>
        <button className="btn btn-primary" onClick={handlePrintReport}>
          <Printer size={18} />
          <span>Print Annual Report</span>
        </button>
      </div>

      {/* Printable Area */}
      <div id="report-printable-area" className="printable-report-container">
        {/* Printable Brand Header */}
        <div className="report-print-only-header">
          <Sprout size={32} className="text-green" />
          <div>
            <h1 className="report-print-title">TWIHAZE MU BIRIBWA COOPERATIVE</h1>
            <p className="report-print-sub">Annual Farm Products Performance & Analytics Statement</p>
          </div>
        </div>

        {/* Aggregated stats row */}
        <div className="report-stats-grid">
          {/* Card 1 */}
          <div className="rep-stat-card border-green">
            <TrendingUp size={24} className="rep-card-icon text-green" />
            <div className="rep-card-text">
              <span className="rep-card-label">Cumulative Sales Value</span>
              <h2 className="rep-card-val text-green">RWF {stats.totalSales.toLocaleString()}</h2>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rep-stat-card border-blue">
            <Package size={24} className="rep-card-icon text-blue" />
            <div className="rep-card-text">
              <span className="rep-card-label">Active Stock in Reserve</span>
              <h2 className="rep-card-val text-blue">{stats.totalStock} kg</h2>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rep-stat-card border-orange">
            <Truck size={24} className="rep-card-icon text-orange" />
            <div className="rep-card-text">
              <span className="rep-card-label">Pending Order Deliveries</span>
              <h2 className="rep-card-val text-orange">{stats.pendingDeliveries} awaiting</h2>
            </div>
          </div>
        </div>

        {/* Dynamic graphics and breakdown tables */}
        <div className="report-breakdowns-grid">
          {/* Sales chart */}
          <div className="card report-card">
            <h3 className="card-title">Cooperative Monthly Sales Trend</h3>
            <div className="rep-chart-wrapper">
              <svg viewBox="0 0 500 240" className="rep-svg-chart">
                <line x1="50" y1="30" x2="480" y2="30" stroke="#f1f5f2" strokeWidth="1" />
                <line x1="50" y1="80" x2="480" y2="80" stroke="#f1f5f2" strokeWidth="1" />
                <line x1="50" y1="130" x2="480" y2="130" stroke="#f1f5f2" strokeWidth="1" />
                <line x1="50" y1="180" x2="480" y2="180" stroke="#f1f5f2" strokeWidth="1" />
                
                <line x1="50" y1="180" x2="480" y2="180" stroke="#94a3b8" strokeWidth="2" />
                <line x1="50" y1="20" x2="50" y2="180" stroke="#94a3b8" strokeWidth="2" />

                {/* Draw SVG Bar chart manually representing monthlySales */}
                {monthlySales.map((item, idx) => {
                  const x = 75 + (idx * 80);
                  // Calculate height based on sales value (max 5M sales)
                  const height = (item.sales / 5000000) * 150;
                  const y = 180 - height;
                  
                  return (
                    <g key={idx}>
                      {/* Bar */}
                      <rect x={x} y={y} width="36" height={height} rx="4" fill="var(--coop-green-light)" />
                      {/* Value label */}
                      <text x={x + 18} y={y - 8} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--coop-green-dark)">
                        {(item.sales / 1000000).toFixed(1)}M
                      </text>
                      {/* X label */}
                      <text x={x + 18} y="198" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                        {item.month}
                      </text>
                    </g>
                  );
                })}

                {/* Y axes labels */}
                <text x="40" y="35" textAnchor="end" fontSize="10" fill="#64748b">5M</text>
                <text x="40" y="85" textAnchor="end" fontSize="10" fill="#64748b">3M</text>
                <text x="40" y="135" textAnchor="end" fontSize="10" fill="#64748b">1M</text>
                <text x="40" y="185" textAnchor="end" fontSize="10" fill="#64748b">0</text>
              </svg>
            </div>
          </div>

          {/* Product stock breakdown */}
          <div className="card report-card">
            <h3 className="card-title">Inventory Composition Summary</h3>
            <div className="table-responsive">
              <table className="custom-table text-sm">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Current Reserve</th>
                    <th>Percentage %</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Mock representation of stock distributions */}
                  <tr>
                    <td className="font-bold">Organic Maize Flour</td>
                    <td>50 kg</td>
                    <td className="font-semibold">39.1%</td>
                  </tr>
                  <tr>
                    <td className="font-bold">Irish Potatoes (Kinigi)</td>
                    <td>40 kg</td>
                    <td className="font-semibold">31.3%</td>
                  </tr>
                  <tr>
                    <td className="font-bold">Dry Beans</td>
                    <td>38 kg</td>
                    <td className="font-semibold">29.6%</td>
                  </tr>
                  <tr className="bg-light-green font-bold">
                    <td>Total Stock</td>
                    <td>{stats.totalStock} kg</td>
                    <td>100%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .printable-report-container {
          background-color: #ffffff;
          padding: 2.5rem;
          border-radius: 16px;
          border: 1px solid var(--border-color);
        }

        .report-print-only-header {
          display: none;
          align-items: center;
          gap: 1rem;
          border-bottom: 2px solid var(--coop-green-light);
          padding-bottom: 1.5rem;
          margin-bottom: 2rem;
        }

        .report-print-title {
          font-size: 1.35rem;
          font-weight: 900;
          color: var(--coop-green-dark);
        }

        .report-print-sub {
          font-size: 0.85rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .report-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }

        .rep-stat-card {
          background-color: var(--bg-main);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .rep-card-icon {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          background-color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-sm);
        }

        .rep-card-text {
          display: flex;
          flex-direction: column;
        }

        .rep-card-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
        }

        .rep-card-val {
          font-size: 1.35rem;
          font-weight: 800;
        }

        .border-green {
          border-left: 4px solid var(--coop-green-light);
        }
        .border-blue {
          border-left: 4px solid var(--info);
        }
        .border-orange {
          border-left: 4px solid var(--warning);
        }

        .report-breakdowns-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 2rem;
        }

        @media (max-width: 992px) {
          .report-breakdowns-grid {
            grid-template-columns: 1fr;
          }
          .report-stats-grid {
            grid-template-columns: 1fr;
          }
        }

        .rep-chart-wrapper {
          min-height: 240px;
          width: 100%;
        }

        .rep-svg-chart {
          width: 100%;
          max-height: 240px;
        }

        .text-blue {
          color: var(--info);
        }
        .text-orange {
          color: var(--warning);
        }

        .bg-light-green {
          background-color: var(--bg-main);
        }

        /* Print styles */
        @media print {
          body {
            background-color: #ffffff;
            color: #000000;
          }
          .main-content {
            margin-left: 0;
            padding: 0;
          }
          .coop-header, .coop-sidebar, .btn, .action-bar-row {
            display: none !important;
          }
          .printable-report-container {
            border: none;
            padding: 0;
          }
          .report-print-only-header {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ReportsPanel;
