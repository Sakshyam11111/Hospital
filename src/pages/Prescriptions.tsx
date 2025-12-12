import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Pill, Plus } from 'lucide-react';
import { prescriptionService } from '../services/api';
import { Prescription, Medication } from '../types';
import { Form, FormGroup, Label, Select, Input, TextArea } from '../components/Form';

export function Prescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    medication_id: '',
    dosage: '',
    frequency: 'Twice daily',
    duration_days: '7',
    quantity: '14',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [presc, meds] = await Promise.all([
          prescriptionService.getPrescriptions(user?.role === 'patient' ? user.id : undefined),
          prescriptionService.getMedications(),
        ]);
        setPrescriptions(presc || []);
        setMedications(meds || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load prescriptions');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      if (user?.role !== 'doctor') {
        setError('Only doctors can create prescriptions');
        return;
      }
      const patientId = user.id;
      await prescriptionService.createPrescription({
        patient_id: patientId,
        doctor_id: user.id,
        medication_id: formData.medication_id,
        dosage: formData.dosage,
        frequency: formData.frequency,
        duration_days: formData.duration_days ? parseInt(formData.duration_days) : undefined,
        quantity: parseInt(formData.quantity),
        status: 'active',
      });
      setShowForm(false);
      setFormData({ medication_id: '', dosage: '', frequency: 'Twice daily', duration_days: '7', quantity: '14' });
      const updated = await prescriptionService.getPrescriptions();
      setPrescriptions(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create prescription');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading prescriptions...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Prescriptions</h1>
        {user?.role === 'doctor' && (
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            <Plus size={18} className="mr-2" />
            New Prescription
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {showForm && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900">Prescribe Medication</h2>
          </CardHeader>
          <CardBody>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="medication" required>
                  Medication
                </Label>
                <Select
                  id="medication"
                  options={medications.map((m) => ({ value: m.id, label: `${m.name} - ${m.dosage}` }))}
                  value={formData.medication_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, medication_id: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="dosage" required>
                  Dosage
                </Label>
                <Input
                  id="dosage"
                  type="text"
                  placeholder="e.g., 500mg"
                  value={formData.dosage}
                  onChange={(e) => setFormData((prev) => ({ ...prev, dosage: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="frequency" required>
                  Frequency
                </Label>
                <Input
                  id="frequency"
                  type="text"
                  placeholder="e.g., Twice daily"
                  value={formData.frequency}
                  onChange={(e) => setFormData((prev) => ({ ...prev, frequency: e.target.value }))}
                />
              </FormGroup>

              <div className="grid grid-cols-2 gap-4">
                <FormGroup>
                  <Label htmlFor="duration">Duration (days)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration_days}
                    onChange={(e) => setFormData((prev) => ({ ...prev, duration_days: e.target.value }))}
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="quantity" required>
                    Quantity
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData((prev) => ({ ...prev, quantity: e.target.value }))}
                  />
                </FormGroup>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary">
                  Issue Prescription
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      )}

      {prescriptions.length === 0 ? (
        <div className="text-center py-12">
          <Pill size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No prescriptions found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {prescriptions.map((presc) => (
            <Card key={presc.id}>
              <CardBody>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {medications.find((m) => m.id === presc.medication_id)?.name || 'Medication'}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">Dosage</p>
                        <p className="font-medium text-gray-900">{presc.dosage}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Frequency</p>
                        <p className="font-medium text-gray-900">{presc.frequency}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Quantity</p>
                        <p className="font-medium text-gray-900">{presc.quantity}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Duration</p>
                        <p className="font-medium text-gray-900">{presc.duration_days} days</p>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      presc.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : presc.status === 'completed'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {presc.status}
                  </span>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
