import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Alert } from '../components/Alert';
import { Users, Calendar, DollarSign, Beaker, AlertCircle } from 'lucide-react';
import { appointmentService, emergencyService, billingService, labService } from '../services/api';
import { Appointment, EmergencyAdmission, Invoice, LabOrder } from '../types';

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appointments: 0,
    emergencies: 0,
    revenue: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentItems, setRecentItems] = useState<{
    appointments: Appointment[];
    emergencies: EmergencyAdmission[];
  }>({ appointments: [], emergencies: [] });

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        if (user?.role === 'doctor') {
          const appointments = await appointmentService.getAppointments({ doctorId: user.id });
          setRecentItems((prev) => ({
            ...prev,
            appointments: appointments?.slice(0, 5) || [],
          }));
          setStats((prev) => ({
            ...prev,
            appointments: appointments?.length || 0,
          }));
        } else if (user?.role === 'admin') {
          const [appointments, emergencies, invoices, labOrders] = await Promise.all([
            appointmentService.getAppointments(),
            emergencyService.getEmergencyQueue(),
            billingService.getInvoices(),
            labService.getLabOrders(),
          ]);

          setRecentItems({
            appointments: appointments?.slice(0, 5) || [],
            emergencies: emergencies?.slice(0, 5) || [],
          });

          const totalRevenue = invoices?.reduce((sum: number, inv: Invoice) => sum + (inv.paid_amount || 0), 0) || 0;
          const pendingInvoices = invoices?.filter((inv: Invoice) => inv.status === 'pending').length || 0;

          setStats({
            appointments: appointments?.length || 0,
            emergencies: emergencies?.length || 0,
            revenue: totalRevenue,
            pending: pendingInvoices,
          });
        } else if (user?.role === 'patient') {
          const appointments = await appointmentService.getAppointments({ patientId: user.id });
          setStats((prev) => ({
            ...prev,
            appointments: appointments?.length || 0,
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadDashboard();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.full_name}!
        </h1>
        <p className="text-gray-600 mt-2">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {error && <Alert type="error" message={error} />}

      {user?.role === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Today's Appointments</p>
                <p className="text-2xl font-bold text-gray-900">{stats.appointments}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-red-100 p-3 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">ER Cases</p>
                <p className="text-2xl font-bold text-gray-900">{stats.emergencies}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Revenue (Today)</p>
                <p className="text-2xl font-bold text-gray-900">${stats.revenue.toFixed(2)}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Pending Invoices</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {user?.role === 'doctor' && (
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 className="text-xl font-bold text-white">Your Appointments Today</h2>
          </CardHeader>
          <CardBody>
            {recentItems.appointments.length > 0 ? (
              <div className="space-y-3">
                {recentItems.appointments.map((apt) => (
                  <div key={apt.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <p className="font-medium text-gray-900">Appointment #{apt.id.slice(0, 8)}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(apt.appointment_date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No appointments scheduled for today</p>
            )}
          </CardBody>
        </Card>
      )}

      {user?.role === 'patient' && (
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 className="text-xl font-bold text-white">Your Healthcare Information</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <p className="text-gray-600 text-sm">Scheduled Appointments</p>
              <p className="text-2xl font-bold text-gray-900">{stats.appointments}</p>
            </div>
            <p className="text-sm text-gray-600">
              Access your medical records, appointment history, lab results, and billing information from the menu.
            </p>
          </CardBody>
        </Card>
      )}

      {user?.role === 'admin' && recentItems.emergencies.length > 0 && (
        <Card className="border-red-200">
          <CardHeader className="bg-red-50">
            <h2 className="text-xl font-bold text-red-900">Active Emergency Cases</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {recentItems.emergencies.map((er) => (
                <div key={er.id} className="border-l-4 border-red-500 pl-4 py-2">
                  <p className="font-medium text-gray-900">{er.chief_complaint}</p>
                  <p className="text-sm text-gray-600">Triage: {er.triage_level}</p>
                  <span className="inline-block mt-1 px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                    {er.current_status}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
