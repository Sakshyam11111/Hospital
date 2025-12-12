import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { FileText, Plus, Heart, Thermometer, Wind } from 'lucide-react';
import { medicalRecordService } from '../services/api';
import { MedicalRecord } from '../types';
import { Form, FormGroup, Label, TextArea, Input } from '../components/Form';

export function MedicalRecords() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    chief_complaint: '',
    findings: '',
    diagnosis: '',
    treatment_plan: '',
    vital_signs_bp: '',
    vital_signs_hr: '',
    vital_signs_temp: '',
    vital_signs_rr: '',
  });

  useEffect(() => {
    const loadRecords = async () => {
      try {
        setLoading(true);
        const data = await medicalRecordService.getRecords(user?.id || '');
        setRecords(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load records');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadRecords();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await medicalRecordService.createRecord({
        patient_id: user?.id || '',
        doctor_id: user?.id || '',
        visit_date: new Date().toISOString(),
        ...formData,
        vital_signs_hr: formData.vital_signs_hr ? parseInt(formData.vital_signs_hr) : undefined,
        vital_signs_temp: formData.vital_signs_temp ? parseFloat(formData.vital_signs_temp) : undefined,
        vital_signs_rr: formData.vital_signs_rr ? parseInt(formData.vital_signs_rr) : undefined,
      });
      setShowForm(false);
      setFormData({
        chief_complaint: '',
        findings: '',
        diagnosis: '',
        treatment_plan: '',
        vital_signs_bp: '',
        vital_signs_hr: '',
        vital_signs_temp: '',
        vital_signs_rr: '',
      });
      const updated = await medicalRecordService.getRecords(user?.id || '');
      setRecords(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save record');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading medical records...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Medical Records</h1>
        {user?.role === 'doctor' && (
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            <Plus size={18} className="mr-2" />
            New Record
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {showForm && (
        <Card>
          <CardHeader className="bg-blue-50">
            <h2 className="text-xl font-semibold text-gray-900">Add Medical Record</h2>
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
                <Label htmlFor="findings">Findings</Label>
                <TextArea
                  id="findings"
                  value={formData.findings}
                  onChange={(e) => setFormData((prev) => ({ ...prev, findings: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <TextArea
                  id="diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))}
                />
              </FormGroup>

              <div className="grid grid-cols-2 gap-4">
                <FormGroup>
                  <Label htmlFor="bp">Blood Pressure</Label>
                  <Input
                    id="bp"
                    type="text"
                    placeholder="120/80"
                    value={formData.vital_signs_bp}
                    onChange={(e) => setFormData((prev) => ({ ...prev, vital_signs_bp: e.target.value }))}
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="hr">Heart Rate (bpm)</Label>
                  <Input
                    id="hr"
                    type="number"
                    value={formData.vital_signs_hr}
                    onChange={(e) => setFormData((prev) => ({ ...prev, vital_signs_hr: e.target.value }))}
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="temp">Temperature (°C)</Label>
                  <Input
                    id="temp"
                    type="number"
                    step="0.1"
                    value={formData.vital_signs_temp}
                    onChange={(e) => setFormData((prev) => ({ ...prev, vital_signs_temp: e.target.value }))}
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="rr">Respiratory Rate</Label>
                  <Input
                    id="rr"
                    type="number"
                    value={formData.vital_signs_rr}
                    onChange={(e) => setFormData((prev) => ({ ...prev, vital_signs_rr: e.target.value }))}
                  />
                </FormGroup>
              </div>

              <FormGroup>
                <Label htmlFor="treatment">Treatment Plan</Label>
                <TextArea
                  id="treatment"
                  value={formData.treatment_plan}
                  onChange={(e) => setFormData((prev) => ({ ...prev, treatment_plan: e.target.value }))}
                />
              </FormGroup>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary">
                  Save Record
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      )}

      {records.length === 0 ? (
        <div className="text-center py-12">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No medical records found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {records.map((record) => (
            <Card key={record.id}>
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600">Visit Date</p>
                    <p className="text-xl font-semibold text-gray-900">
                      {new Date(record.visit_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-blue-600 text-white text-sm rounded-full">
                    v{record.version}
                  </span>
                </div>
              </CardHeader>
              <CardBody>
                {record.chief_complaint && (
                  <div className="mb-4">
                    <p className="font-medium text-gray-900">Chief Complaint</p>
                    <p className="text-gray-700">{record.chief_complaint}</p>
                  </div>
                )}

                {(record.vital_signs_bp || record.vital_signs_hr || record.vital_signs_temp) && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                    {record.vital_signs_bp && (
                      <div>
                        <p className="text-xs text-gray-600">Blood Pressure</p>
                        <p className="font-semibold text-gray-900">{record.vital_signs_bp}</p>
                      </div>
                    )}
                    {record.vital_signs_hr && (
                      <div>
                        <p className="text-xs text-gray-600">Heart Rate</p>
                        <p className="font-semibold text-gray-900">{record.vital_signs_hr} bpm</p>
                      </div>
                    )}
                    {record.vital_signs_temp && (
                      <div>
                        <p className="text-xs text-gray-600">Temperature</p>
                        <p className="font-semibold text-gray-900">{record.vital_signs_temp}°C</p>
                      </div>
                    )}
                    {record.vital_signs_rr && (
                      <div>
                        <p className="text-xs text-gray-600">Resp. Rate</p>
                        <p className="font-semibold text-gray-900">{record.vital_signs_rr}</p>
                      </div>
                    )}
                  </div>
                )}

                {record.diagnosis && (
                  <div className="mb-4">
                    <p className="font-medium text-gray-900">Diagnosis</p>
                    <p className="text-gray-700">{record.diagnosis}</p>
                  </div>
                )}

                {record.treatment_plan && (
                  <div>
                    <p className="font-medium text-gray-900">Treatment Plan</p>
                    <p className="text-gray-700">{record.treatment_plan}</p>
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
