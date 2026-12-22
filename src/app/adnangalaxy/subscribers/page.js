'use client';

import { useEffect, useState } from 'react';
import { Trash2, Copy, Check } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { adminFetch } from '@/lib/adminApi';
import { formatDate } from '@/lib/format';

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadSubs = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/subscribers');
      setSubscribers(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubs();
  }, []);

  const handleDelete = async (id) => {
    await adminFetch(`/subscribers/${id}`, { method: 'DELETE' });
    await loadSubs();
  };

  const handleCopyAll = async () => {
    const csv = subscribers.map((s) => s.email).join('\n');
    await navigator.clipboard.writeText(csv);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AdminShell
      title="Newsletter Subscribers"
      subtitle={`${subscribers.length} emails collected from the storefront banner`}
      actions={
        subscribers.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] text-white text-xs font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Emails' : 'Copy All Emails'}
          </button>
        )
      }
    >
      <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-[#6b736a]">Loading subscribers...</p>
        ) : subscribers.length === 0 ? (
          <p className="p-12 text-center text-sm text-[#6b736a]">No subscribers yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f9f6] text-[#6a7369] uppercase tracking-wider text-[10.5px]">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Subscribed</th>
                <th className="px-5 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ec]">
              {subscribers.map((s) => (
                <tr key={s._id} className="hover:bg-[#fafbf9]">
                  <td className="px-5 py-3.5 font-medium text-[#111311]">{s.email}</td>
                  <td className="px-5 py-3.5 text-[#6d766c]">{formatDate(s.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(s._id)}
                      className="p-2 rounded-lg hover:bg-[#b94a3e]/10 text-[#b94a3e]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
