import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import StatsCard from '../components/StatsCard';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/admin/stats'), api('/admin/users'), api('/admin/interactions')])
      .then(([s, u, i]) => {
        setStats(s);
        setUsers(u);
        setInteractions(i);
      })
      .catch(err => setError(err.message));
  }, []);

  if (error) {
    return (
      <main className="container">
        <div className="card">
          <h2>Dashboard Error</h2>
          <p>{error}</p>
          <p>Please login with admin@example.com / admin123</p>
        </div>
      </main>
    );
  }

  if (!stats) return <main className="container"><div className="card">Loading dashboard...</div></main>;

  return (
    <main className="container dashboard">
      <div className="section-title">
        <h1>Admin Dashboard</h1>
        <span>Recommendation Analytics</span>
      </div>
      <div className="stats-grid">
        <StatsCard title="Products" value={stats.totalProducts} note="Catalog items" />
        <StatsCard title="Users" value={stats.totalUsers} note="Registered users" />
        <StatsCard title="Ratings" value={stats.totalRatings} note="Training signals" />
        <StatsCard title="Interactions" value={stats.totalInteractions} note="Behaviour logs" />
        <StatsCard title="Revenue" value={`Rs. ${stats.estimatedRevenue.toLocaleString('en-IN')}`} note="Estimated sales" />
        <StatsCard title="Average Rating" value={stats.averageRating} note="Product quality" />
      </div>

      <div className="dash-grid">
        <div className="card">
          <h2>ML Model Evaluation</h2>
          <table>
            <tbody>
              {Object.entries(stats.modelMetrics).map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Category Distribution</h2>
          <table>
            <tbody>
              {Object.entries(stats.categories).map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <h2>Users</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Recent Interactions</h2>
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Product</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {interactions.map((i, idx) => (
                <tr key={`${i.userId}-${i.productId}-${i.timestamp || idx}`}>
                  <td>{i.userId}</td>
                  <td>{i.productId}</td>
                  <td>{i.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
