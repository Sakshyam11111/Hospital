import React, { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Alert } from '../components/Alert';
import { BarChart3 } from 'lucide-react';
import { appointmentService, billingService, labService, emergencyService } from '../services/api';

export function Analytics() {
  const [stats, setStats] = useState({
    totalAppointments: 0,
    completedAppointments: 0,
    totalRevenue: 0,
    averageRevenue: 0,
    totalLabTests: 0,
    completedLabTests: 0,
    emergencyCases: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        const [appointments, invoices, labOrders, emergencies] = await Promise.all([
          appointmentService.getAppointments(),
          billingService.getInvoices(),
          labService.getLabOrders(),
          emergencyService.getEmergencyQueue(),
        ]);

        const completed = appointments?.filter((a) => a.status === 'completed').length || 0;
        const totalRev = invoices?.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0) || 0;
        const completedLabs = labOrders?.filter((l) => l.status === 'completed').length || 0;

        setStats({
          totalAppointments: appointments?.length || 0,
          completedAppointments: completed,
          totalRevenue: totalRev,
          averageRevenue: (appointments?.length || 0) > 0 ? totalRev / (appointments?.length || 1) : 0,
          totalLabTests: labOrders?.length || 0,
          completedLabTests: completedLabs,
          emergencyCases: emergencies?.length || 0,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  const metrics = [
    {
      label: 'Total Appointments',
      value: stats.totalAppointments,
      detail: `${stats.completedAppointments} completed`,
      color: 'bg-blue-100 text-blue-800',
    },
    {
      label: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      detail: `Avg: $${stats.averageRevenue.toFixed(2)}`,
      color: 'bg-green-100 text-green-800',
    },
    {
      label: 'Lab Tests',
      value: stats.totalLabTests,
      detail: `${stats.completedLabTests} completed`,
      color: 'bg-purple-100 text-purple-800',
    },
    {
      label: 'Emergency Cases',
      value: stats.emergencyCases,
      detail: 'Active cases',
      color: 'bg-red-100 text-red-800',
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Analytics & Reporting</h1>

      {error && <Alert type="error" message={error} />}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => (
          <Card key={idx}>
            <CardBody>
              <p className="text-gray-600 text-sm mb-2">{metric.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{metric.value}</p>
              <p className="text-xs text-gray-500">{metric.detail}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="bg-blue-50">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 size={24} />
            Key Performance Indicators
          </h2>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Appointment Completion Rate</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.totalAppointments > 0 ? ((stats.completedAppointments / stats.totalAppointments) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${stats.totalAppointments > 0 ? (stats.completedAppointments / stats.totalAppointments) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Lab Test Completion Rate</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.totalLabTests > 0 ? ((stats.completedLabTests / stats.totalLabTests) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${stats.totalLabTests > 0 ? (stats.completedLabTests / stats.totalLabTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-gray-900">Financial Summary</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-gray-600 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-gray-600 text-sm">Average per Appointment</p>
              <p className="text-2xl font-bold text-blue-600">${stats.averageRevenue.toFixed(2)}</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
