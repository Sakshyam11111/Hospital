import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { AlertCircle, Plus } from 'lucide-react';
import { emergencyService } from '../services/api';
import { EmergencyAdmission } from '../types';
import { Form, FormGroup, Label, TextArea, Select, Input } from '../components/Form';

export function Emergency() {
  const { user } = useAuth();
  const [admissions, setAdmissions] = useState<EmergencyAdmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    chief_complaint: '',
    triage_level: '3-urgent',
  });

  useEffect(() => {
    const loadAdmissions = async () => {
      try {
        setLoading(true);
        const data = await emergencyService.getEmergencyQueue();
        setAdmissions(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load ER data');
      } finally {
        setLoading(false);
      }
    };

    loadAdmissions();
    const interval = setInterval(loadAdmissions, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await emergencyService.admitEmergency({
        patient_id: user?.id || '',
        admission_time: new Date().toISOString(),
        triage_level: formData.triage_level as '1-critical' | '2-emergent' | '3-urgent' | '4-less_urgent' | '5-minor',
        chief_complaint: formData.chief_complaint,
        current_status: 'waiting',
      });
      setShowForm(false);
      setFormData({ chief_complaint: '', triage_level: '3-urgent' });
      const updated = await emergencyService.getEmergencyQueue();
      setAdmissions(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to admit patient');
    }
  };

  const triageColors: Record<string, string> = {
    '1-critical': 'bg-red-100 text-red-800 border-red-300',
    '2-emergent': 'bg-orange-100 text-orange-800 border-orange-300',
    '3-urgent': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    '4-less_urgent': 'bg-blue-100 text-blue-800 border-blue-300',
    '5-minor': 'bg-green-100 text-green-800 border-green-300',
  };

  if (loading) {
    return <div className="text-center py-8">Loading ER data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Emergency Department</h1>
        {user?.role === 'patient' && (
          <Button variant="danger" onClick={() => setShowForm(!showForm)}>
            <AlertCircle size={18} className="mr-2" />
            ER Admission
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="grid grid-cols-5 gap-2 text-center text-sm">
        {['Critical', 'Emergent', 'Urgent', 'Less Urgent', 'Minor'].map((label, idx) => (
          <div key={label} className={`p-2 rounded ${Object.values(triageColors)[idx]}`}>
            <p className="font-semibold">{label}</p>
            <p className="text-lg font-bold">
              {admissions.filter((a) => a.triage_level === Object.keys(triageColors)[idx]).length}
            </p>
          </div>
        ))}
      </div>

      {showForm && (
        <Card>
          <CardHeader className="bg-red-50">
            <h2 className="text-xl font-semibold text-gray-900">Emergency Admission</h2>
          </CardHeader>
          <CardBody>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="complaint" required>
                  Chief Complaint
                </Label>
                <TextArea
                  id="complaint"
                  value={formData.chief_complaint}
                  onChange={(e) => setFormData((prev) => ({ ...prev, chief_complaint: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="triage">Triage Level</Label>
                <Select
                  id="triage"
                  options={[
                    { value: '1-critical', label: 'Critical' },
                    { value: '2-emergent', label: 'Emergent' },
                    { value: '3-urgent', label: 'Urgent' },
                    { value: '4-less_urgent', label: 'Less Urgent' },
                    { value: '5-minor', label: 'Minor' },
                  ]}
                  value={formData.triage_level}
                  onChange={(e) => setFormData((prev) => ({ ...prev, triage_level: e.target.value }))}
                />
              </FormGroup>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="danger">
                  Admit
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      )}

      <div className="grid gap-4">
        {admissions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No patients in ER queue</p>
          </div>
        ) : (
          admissions.map((admission) => (
            <Card key={admission.id} className={`border-l-4 ${triageColors[admission.triage_level]}`}>
              <CardBody>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{admission.chief_complaint}</h3>
                    <p className="text-sm text-gray-600">Admitted: {new Date(admission.admission_time).toLocaleTimeString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${triageColors[admission.triage_level]}`}>
                    {admission.triage_level.split('-')[1].toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <p className="text-gray-600">Status</p>
                    <p className="font-medium text-gray-900 capitalize">{admission.current_status}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Wait Time</p>
                    <p className="font-medium text-gray-900">
                      {Math.round((new Date().getTime() - new Date(admission.admission_time).getTime()) / 60000)} min
                    </p>
                  </div>
                </div>

                {admission.notes && (
                  <div className="text-sm bg-gray-50 p-2 rounded mb-3">
                    <p className="text-gray-600">Notes: {admission.notes}</p>
                  </div>
                )}

                {(user?.role === 'doctor' || user?.role === 'nurse' || user?.role === 'admin') && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="primary">
                      View Patient
                    </Button>
                    {admission.current_status !== 'discharged' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => emergencyService.updateEmergencyStatus(admission.id, { current_status: 'discharged' })}
                      >
                        Discharge
                      </Button>
                    )}
                  </div>
                )}
              </CardBody>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
