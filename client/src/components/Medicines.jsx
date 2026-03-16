import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useTranslation from '../hooks/useTranslation';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const TIMING_LABELS = {
  beforeBreakfast: { label: 'Before Breakfast', time: '7:00 AM', icon: '🌅' },
  afterBreakfast: { label: 'After Breakfast', time: '9:00 AM', icon: '☀️' },
  beforeLunch: { label: 'Before Lunch', time: '12:00 PM', icon: '🌤️' },
  afterLunch: { label: 'After Lunch', time: '2:00 PM', icon: '🌞' },
  beforeDinner: { label: 'Before Dinner', time: '7:00 PM', icon: '🌆' },
  afterDinner: { label: 'After Dinner', time: '9:00 PM', icon: '🌙' },
};

function Medicines() {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const [medicines, setMedicines] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('today');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const [todayRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/medicines/today`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/medicines/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!todayRes.ok || !statsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const todayData = await todayRes.json();
      const statsData = await statsRes.json();

      setMedicines(todayData.data);
      setStats(statsData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">{t('My Medicines')}</h1>
          <p className="text-gray-500 mt-1">{t('Track and manage your medication')}</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
              <p className="text-3xl font-bold">{stats.summary.totalMedicines}</p>
              <p className="text-sm opacity-90">{t('Active Medicines')}</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
              <p className="text-3xl font-bold">{stats.summary.totalTakenAllTime}</p>
              <p className="text-sm opacity-90">{t('Total Taken')}</p>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-4 text-white">
              <p className="text-3xl font-bold">{stats.summary.totalMissedAllTime}</p>
              <p className="text-sm opacity-90">{t('Total Missed')}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-4 text-white">
              <p className="text-3xl font-bold">
                {stats.summary.takenToday}/{stats.summary.scheduledToday}
              </p>
              <p className="text-sm opacity-90">{t("Today's Progress")}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
              <p className="text-3xl font-bold">{stats.summary.adherenceRate}%</p>
              <p className="text-sm opacity-90">{t('Adherence Rate')}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('today')}
            className={`pb-3 px-1 font-medium transition ${
              activeTab === 'today'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t("Today's Medicines")}
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 px-1 font-medium transition ${
              activeTab === 'all'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('All Medicines')}
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`pb-3 px-1 font-medium transition ${
              activeTab === 'stats'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('Statistics')}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            {medicines.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <p className="text-gray-500 text-lg">{t('No medicines scheduled for today')}</p>
              </div>
            ) : (
              medicines.map((medicine) => (
                <MedicineCard key={medicine.id} medicine={medicine} onUpdate={fetchData} t={t} />
              ))
            )}
          </div>
        )}

        {activeTab === 'all' && stats && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                    {t('Medicine')}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                    {t('Quantity Left')}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                    {t('Taken')}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                    {t('Missed')}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                    {t('Today')}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                    {t('Status')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.medicines.map((med) => {
                  const adherence =
                    med.takenCount + med.missedCount > 0
                      ? Math.round((med.takenCount / (med.takenCount + med.missedCount)) * 100)
                      : 100;

                  return (
                    <tr key={med.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{med.name}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            med.quantity <= 5
                              ? 'bg-red-100 text-red-700'
                              : med.quantity <= 10
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {med.quantity} {t('tablets')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-green-600 font-semibold">{med.takenCount}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-red-600 font-semibold">{med.missedCount}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-blue-600 font-semibold">
                          {med.takenToday}/{med.scheduledToday}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                adherence >= 80
                                  ? 'bg-green-500'
                                  : adherence >= 50
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${adherence}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{adherence}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'stats' && stats && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Adherence Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('Overall Adherence')}</h3>
              <div className="flex items-center justify-center">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="12"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke={
                        stats.summary.adherenceRate >= 80
                          ? '#22c55e'
                          : stats.summary.adherenceRate >= 50
                          ? '#eab308'
                          : '#ef4444'
                      }
                      strokeWidth="12"
                      strokeDasharray={`${(stats.summary.adherenceRate / 100) * 440} 440`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-800">
                      {stats.summary.adherenceRate}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.summary.totalTakenAllTime}
                  </p>
                  <p className="text-sm text-gray-500">{t('Doses Taken')}</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.summary.totalMissedAllTime}
                  </p>
                  <p className="text-sm text-gray-500">{t('Doses Missed')}</p>
                </div>
              </div>
            </div>

            {/* Today's Progress */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t("Today's Progress")}</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">{t('Completed')}</span>
                    <span className="font-medium">
                      {stats.summary.takenToday} / {stats.summary.scheduledToday}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          stats.summary.scheduledToday > 0
                            ? (stats.summary.takenToday / stats.summary.scheduledToday) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {stats.summary.scheduledToday}
                    </p>
                    <p className="text-xs text-gray-500">{t('Scheduled')}</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{stats.summary.takenToday}</p>
                    <p className="text-xs text-gray-500">{t('Taken')}</p>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-600">
                      {stats.summary.pendingToday}
                    </p>
                    <p className="text-xs text-gray-500">{t('Pending')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Per-Medicine Stats */}
            <div className="md:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('Medicine Breakdown')}</h3>
              <div className="space-y-4">
                {stats.medicines.map((med) => {
                  const total = med.takenCount + med.missedCount;
                  const takenPercent = total > 0 ? (med.takenCount / total) * 100 : 100;

                  return (
                    <div key={med.id}>
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-gray-700">{med.name}</span>
                        <span className="text-sm text-gray-500">
                          {med.takenCount} {t('taken')} / {med.missedCount} {t('missed')}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div className="h-full flex">
                          <div
                            className="bg-green-500 h-full"
                            style={{ width: `${takenPercent}%` }}
                          ></div>
                          <div
                            className="bg-red-400 h-full"
                            style={{ width: `${100 - takenPercent}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Medicine Card Component
function MedicineCard({ medicine, onUpdate, t }) {
  const [actionLoading, setActionLoading] = useState({});

  const handleTake = async (timing) => {
    setActionLoading((prev) => ({ ...prev, [timing]: true }));

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/medicines/${medicine.id}/take`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ timing }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to mark as taken');
      }

      onUpdate();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading((prev) => ({ ...prev, [timing]: false }));
    }
  };

  const handleUntake = async (timing) => {
    setActionLoading((prev) => ({ ...prev, [timing]: true }));

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/medicines/${medicine.id}/untake`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ timing }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to undo');
      }

      onUpdate();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading((prev) => ({ ...prev, [timing]: false }));
    }
  };

  const allTaken = medicine.timings.every((t) => t.taken);
  const takenCount = medicine.timings.filter((t) => t.taken).length;

  return (
    <div
      className={`bg-white rounded-xl border-2 overflow-hidden ${
        allTaken ? 'border-green-300' : 'border-gray-200'
      }`}
    >
      {/* Medicine Header */}
      <div
        className={`px-6 py-4 flex items-center justify-between ${
          allTaken ? 'bg-green-50' : 'bg-gray-50'
        }`}
      >
        <div className="flex items-center space-x-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
              allTaken ? 'bg-green-500' : 'bg-blue-500'
            }`}
          >
            {allTaken ? '✓' : '💊'}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{medicine.name}</h3>
            <p className="text-sm text-gray-500">
              {medicine.quantity} {t('tablets left')} • {t('Prescribed by')} {medicine.prescribedBy?.name || 'Doctor'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">{t('Progress')}</p>
          <p className="text-lg font-semibold text-gray-800">
            {takenCount}/{medicine.timings.length}
          </p>
        </div>
      </div>

      {/* Timings */}
      <div className="divide-y divide-gray-100">
        {medicine.timings.map((timing) => {
          const info = TIMING_LABELS[timing.slot];
          const isLoading = actionLoading[timing.slot];

          return (
            <div
              key={timing.slot}
              className={`px-6 py-4 flex items-center justify-between ${
                timing.taken ? 'bg-green-50/50' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className="text-xl">{info.icon}</span>
                <div>
                  <p className={`font-medium ${timing.taken ? 'text-green-700' : 'text-gray-700'}`}>
                    {t(info.label)}
                  </p>
                  <p className="text-sm text-gray-500">{info.time}</p>
                </div>
              </div>

              {timing.taken ? (
                <div className="flex items-center space-x-3">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    ✓ {t('Taken')}
                  </span>
                  <button
                    onClick={() => handleUntake(timing.slot)}
                    disabled={isLoading}
                    className="text-sm text-gray-400 hover:text-red-500 transition"
                  >
                    {isLoading ? '...' : t('Undo')}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleTake(timing.slot)}
                  disabled={isLoading}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-medium"
                >
                  {isLoading ? t('Taking...') : t('Take Now')}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Stats Footer */}
      <div className="px-6 py-3 bg-gray-50 flex justify-between text-sm">
        <span className="text-gray-500">
          {t('Total Taken')}: <span className="font-medium text-green-600">{medicine.takenCount}</span>
        </span>
        <span className="text-gray-500">
          {t('Total Missed')}: <span className="font-medium text-red-600">{medicine.missedCount}</span>
        </span>
      </div>
    </div>
  );
}

export default Medicines;
