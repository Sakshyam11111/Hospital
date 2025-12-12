import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { appointmentService, departmentService, staffService } from '../services/api';
import { Appointment, Department, UserProfile } from '../types';
import { Form, FormGroup, Label, Select, Input } from '../components/Form';

export function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    doctor_id: '',
    department_id: '',
    appointment_date: '',
    duration_minutes: '30',
    notes: '',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [appts, depts, docs] = await Promise.all([
          appointmentService.getAppointments(),
          departmentService.getDepartments(),
          staffService.getDoctors(),
        ]);
        setAppointments(appts || []);
        setDepartments(depts || []);
        setDoctors(docs || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load appointments');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await appointmentService.createAppointment({
        patient_id: user?.id || '',
        doctor_id: formData.doctor_id,
        department_id: formData.department_id,
        appointment_date: formData.appointment_date,
        duration_minutes: parseInt(formData.duration_minutes),
        status: 'scheduled',
        notes: formData.notes,
      });
      setShowForm(false);
      setFormData({
        doctor_id: '',
        department_id: '',
        appointment_date: '',
        duration_minutes: '30',
        notes: '',
      });
      const updated = await appointmentService.getAppointments();
      setAppointments(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create appointment');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading appointments...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
        {(user?.role === 'patient' || user?.role === 'receptionist') && (
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            + Schedule Appointment
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {showForm && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900">Schedule New Appointment</h2>
          </CardHeader>
          <CardBody>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="department" required>
                  Department
                </Label>
                <Select
                  id="department"
                  options={departments.map((d) => ({ value: d.id, label: d.name }))}
                  value={formData.department_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, department_id: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="doctor" required>
                  Doctor
                </Label>
                <Select
                  id="doctor"
                  options={doctors
                    .filter((d) => !formData.department_id || d.department_id === formData.department_id)
                    .map((d) => ({ value: d.id, label: d.full_name }))}
                  value={formData.doctor_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, doctor_id: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="date" required>
                  Date & Time
                </Label>
                <Input
                  id="date"
                  type="datetime-local"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData((prev) => ({ ...prev, appointment_date: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, duration_minutes: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </FormGroup>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary">
                  Schedule
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      )}

      {appointments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((apt) => (
            <Card key={apt.id}>
              <CardBody>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar size={18} className="text-blue-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        {new Date(apt.appointment_date).toLocaleDateString()}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <Clock size={16} />
                      <span>
                        {new Date(apt.appointment_date).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin size={16} />
                      <span>{apt.department_id.slice(0, 8)}...</span>
                    </div>
                  </div>
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        apt.status === 'scheduled'
                          ? 'bg-green-100 text-green-800'
                          : apt.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
