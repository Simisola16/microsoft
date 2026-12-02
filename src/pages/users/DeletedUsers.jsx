import { useState, useEffect } from 'react';
import API_URL from '../../config';

const AVATAR_COLORS = ['#0078d4', '#5c2d91', '#038387', '#ca5010', '#498205', '#a19f9d'];

function getInitials(name = '') {
  const parts = String(name).trim().split(/[\s.-]+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getDaysLeft(deletedAt) {
  if (!deletedAt) return 30;
  const elapsedMs = Date.now() - new Date(deletedAt).getTime();
  const elapsedDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  return Math.max(0, 30 - elapsedDays);
}

export default function DeletedUsers() {
  const [deleted, setDeleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [toast, setToast] = useState('');

  const getToken = () => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return auth?.token || '';
  };

  const fetchDeletedUsers = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/users/deleted`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDeleted(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Fetch deleted users error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/users/deleted`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        setDeleted(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleRestore = async (user) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        setDeleted((prev) => prev.filter((u) => u.id !== user.id));
        setSelectedIds((prev) => prev.filter((id) => id !== user.id));
        setToast(`${user.name} (${user.username}) was restored to Active users.`);
      } else {
        setToast('Failed to restore user.');
      }
    } catch (err) {
      console.error('Restore user error:', err);
      setToast('Network error restoring user.');
    }
  };

  const handlePermanentDelete = async (user) => {
    if (
      !window.confirm(
        `Permanently delete ${user.name} (${user.username})? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/permanent`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        setDeleted((prev) => prev.filter((u) => u.id !== user.id));
        setSelectedIds((prev) => prev.filter((id) => id !== user.id));
        setToast(`${user.name} (${user.username}) was permanently deleted.`);
      } else {
        setToast('Failed to permanently delete user.');
      }
    } catch (err) {
      console.error('Permanent delete error:', err);
      setToast('Network error deleting user.');
    }
  };

  const allSelected = deleted.length > 0 && deleted.every((u) => selectedIds.includes(u.id));

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : deleted.map((u) => u.id));
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Deleted users</h1>
          <p className="page-subtitle">
            {deleted.length} deleted {deleted.length === 1 ? 'user' : 'users'}
          </p>
        </div>
        <button className="btn-secondary" onClick={fetchDeletedUsers}>
          Refresh
        </button>
      </div>

      <div className="ms-callout">
        Deleted users can be restored within 30 days. After that, they are permanently deleted.
      </div>

      {toast && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            background: '#dff6dd',
            color: '#107c10',
            borderRadius: 4,
            fontSize: 13,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
          role="status"
        >
          <span>{toast}</span>
          <button onClick={() => setToast('')} style={{ fontWeight: 700, padding: '0 6px' }}>
            ×
          </button>
        </div>
      )}

      <div className="ms-table-wrapper">
        {loading ? (
          <div style={{ padding: 24, fontSize: 13, color: 'var(--ms-gray-600)' }}>
            Loading deleted users...
          </div>
        ) : (
          <table className="ms-table">
            <thead>
              <tr>
                <th className="ms-table-checkbox">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                </th>
                <th>Display name</th>
                <th>Username</th>
                <th>Deleted on</th>
                <th>Days until permanent deletion</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deleted.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 24, textAlign: 'center', color: 'var(--ms-gray-600)' }}>
                    No deleted users found.
                  </td>
                </tr>
              ) : (
                deleted.map((u, idx) => {
                  const deletedDate = u.deletedAt
                    ? new Date(u.deletedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—';
                  const daysLeft = getDaysLeft(u.deletedAt);
                  return (
                    <tr key={u.id}>
                      <td className="ms-table-checkbox">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(u.id)}
                          onChange={() => toggleOne(u.id)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            className="ms-avatar"
                            style={{
                              background: AVATAR_COLORS[idx % AVATAR_COLORS.length],
                              width: 28,
                              height: 28,
                              fontSize: 11,
                            }}
                          >
                            {getInitials(u.name)}
                          </div>
                          <span style={{ fontSize: 13 }}>{u.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm">{u.username}</span>
                      </td>
                      <td>
                        <span className="text-sm">{deletedDate}</span>
                      </td>
                      <td>
                        <span className="badge badge-warning">{daysLeft} days</span>
                      </td>
                      <td>
                        <button
                          className="btn-ghost"
                          style={{ fontSize: 12 }}
                          onClick={() => handleRestore(u)}
                        >
                          Restore
                        </button>
                        <button
                          className="btn-ghost"
                          style={{ fontSize: 12, color: 'var(--ms-red)' }}
                          onClick={() => handlePermanentDelete(u)}
                        >
                          Delete permanently
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
