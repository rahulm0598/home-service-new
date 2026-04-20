import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { token, user } = useAuth();
  const [pendingProviders, setPendingProviders] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, pendingApprovals: 0, approvedProviders: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [providersRes, statsRes] = await Promise.all([
        axios.get('/api/admin/pending-providers', { headers: { 'x-auth-token': token } }),
        axios.get('/api/admin/stats', { headers: { 'x-auth-token': token } })
      ]);
      console.log('Fetched Providers:', providersRes.data);
      console.log('Fetched Stats:', statsRes.data);
      setPendingProviders(providersRes.data || []);
      setStats({
        totalUsers: statsRes.data?.totalUsers || 0,
        pendingApprovals: statsRes.data?.pendingApprovals || 0,
        approvedProviders: statsRes.data?.approvedProviders || 0
      });
    } catch (error) {
      console.error('Error fetching admin data:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const approveProvider = async (id) => {
    try {
      await axios.patch(`/api/admin/approve/${id}`, {}, { headers: { 'x-auth-token': token } });
      setMessage('Provider approved successfully!');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error approving provider:', error);
    }
  };

  if (loading) return <div className="container" style={{padding: '5rem', textAlign: 'center'}}><h2>Loading Master Panel...</h2></div>;

  return (
    <div className="container animate-up" style={{padding: '3rem 1.5rem'}}>
      <div className="admin-header" style={{marginBottom: '3rem'}}>
        <h1 className="section-title" style={{margin: '0', textAlign: 'left'}}>Admin <span>Control Panel</span></h1>
        <p style={{color: 'var(--text-muted)', marginTop: '0.5rem'}}>Manage your expert service network and approvals.</p>
      </div>

      <div className="stats-grid" style={{marginBottom: '3rem'}}>
        <div className="stat-card glass">
          <div className="stat-num">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card glass" style={{borderLeft: '5px solid var(--accent-color)'}}>
          <div className="stat-num">{stats.pendingApprovals}</div>
          <div className="stat-label">Pending Approval</div>
        </div>
        <div className="stat-card glass" style={{borderLeft: '5px solid var(--primary-color)'}}>
          <div className="stat-num">{stats.approvedProviders}</div>
          <div className="stat-label">Active Experts</div>
        </div>
      </div>

      {message && <div className="success-msg" style={{marginBottom: '2rem'}}>{message}</div>}

      <div className="pending-section">
        <h2 style={{marginBottom: '1.5rem', fontWeight: '800'}}>Pending Provider Approvals</h2>
        {pendingProviders.length === 0 ? (
          <div className="empty-state glass" style={{padding: '4rem'}}>
            <p>Zen mode activated. No pending approvals at the moment.</p>
          </div>
        ) : (
          <div className="orders-table-wrap glass">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Expert Name</th>
                  <th>Service</th>
                  <th>City</th>
                  <th>Expertise</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingProviders.map(p => (
                  <tr key={p._id}>
                    <td><strong>{p.username}</strong><br/><small>{p.email}</small></td>
                    <td>{p.providerDetails?.service?.name}</td>
                    <td>{p.providerDetails?.city}</td>
                    <td>{p.providerDetails?.experience} Exp.</td>
                    <td>
                      <button 
                        onClick={() => approveProvider(p._id)} 
                        className="btn btn-primary btn-xs"
                      >
                        Approve Expert
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
