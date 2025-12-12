import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Beaker, Plus } from 'lucide-react';
import { labService } from '../services/api';
import { LabOrder, LabTestType, LabResult } from '../types';
import { Form, FormGroup, Label, Select, Input } from '../components/Form';

export function LabOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [testTypes, setTestTypes] = useState<LabTestType[]>([]);
  const [results, setResults] = useState<Record<string, LabResult[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    lab_test_id: '',
    priority: 'routine',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [ords, tests] = await Promise.all([
          labService.getLabOrders(user?.role === 'patient' ? user.id : undefined),
          labService.getTestTypes(),
        ]);
        setOrders(ords || []);
        setTestTypes(tests || []);

        if (ords && ords.length > 0) {
          const resultsMap: Record<string, LabResult[]> = {};
          await Promise.all(
            ords.map(async (ord) => {
              const res = await labService.getLabResults(ord.id);
              resultsMap[ord.id] = res || [];
            })
          );
          setResults(resultsMap);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load lab orders');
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
      const patientId = user?.role === 'patient' ? user.id : user?.id;
      await labService.createLabOrder({
        patient_id: patientId || '',
        doctor_id: user?.id || '',
        lab_test_id: formData.lab_test_id,
        order_date: new Date().toISOString(),
        status: 'pending',
        priority: formData.priority as 'routine' | 'urgent',
      });
      setShowForm(false);
      const updated = await labService.getLabOrders();
      setOrders(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading lab orders...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Laboratory Orders</h1>
        {user?.role === 'doctor' && (
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            <Plus size={18} className="mr-2" />
            New Order
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {showForm && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900">Create Lab Order</h2>
          </CardHeader>
          <CardBody>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="test" required>
                  Test Type
                </Label>
                <Select
                  id="test"
                  options={testTypes.map((t) => ({ value: t.id, label: t.name }))}
                  value={formData.lab_test_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, lab_test_id: e.target.value }))}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  id="priority"
                  options={[
                    { value: 'routine', label: 'Routine' },
                    { value: 'urgent', label: 'Urgent' },
                  ]}
                  value={formData.priority}
                  onChange={(e) => setFormData((prev) => ({ ...prev, priority: e.target.value }))}
                />
              </FormGroup>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary">
                  Create Order
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <Beaker size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No lab orders found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardBody>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {testTypes.find((t) => t.id === order.lab_test_id)?.name || 'Test'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Order Date: {new Date(order.order_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        order.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : order.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${order.priority === 'urgent' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                      {order.priority}
                    </span>
                  </div>
                </div>

                {results[order.id] && results[order.id].length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                    <p className="font-medium text-green-900 mb-3">Results</p>
                    {results[order.id].map((result) => (
                      <div key={result.id} className="text-sm">
                        <p className="font-medium text-gray-900">{result.result_value}</p>
                        {result.reference_range && <p className="text-gray-600">Range: {result.reference_range}</p>}
                        <p className={`text-xs font-medium mt-1 ${result.status === 'normal' ? 'text-green-600' : result.status === 'abnormal' ? 'text-orange-600' : 'text-red-600'}`}>
                          {result.status.toUpperCase()}
                        </p>
                      </div>
                    ))}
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
