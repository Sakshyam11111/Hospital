import React, { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Form';
import { Alert } from '../components/Alert';
import { Search, Plus } from 'lucide-react';
import { patientService } from '../services/api';
import { UserProfile } from '../types';

export function Patients() {
  const [patients, setPatients] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPatients = async () => {
      if (!search.trim()) {
        setPatients([]);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const results = await patientService.searchPatients(search);
        setPatients(results || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to search patients');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      loadPatients();
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <Button variant="primary" size="md">
          <Plus size={18} className="mr-2" />
          Register Patient
        </Button>
      </div>

      <Card>
        <CardBody>
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <Input
              type="text"
              placeholder="Search patients by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardBody>
      </Card>

      {error && <Alert type="error" message={error} />}

      {loading && <div className="text-center py-8 text-gray-600">Searching patients...</div>}

      {!loading && patients.length === 0 && search && (
        <div className="text-center py-8 text-gray-600">No patients found</div>
      )}

      {!loading && patients.length > 0 && (
        <div className="grid gap-4">
          {patients.map((patient) => (
            <Card key={patient.id}>
              <CardBody>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{patient.full_name}</h3>
                    <p className="text-sm text-gray-600">{patient.phone}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      View Records
                    </Button>
                    <Button variant="primary" size="sm">
                      Schedule
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {!loading && !search && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Start typing a patient name to search</p>
        </div>
      )}
    </div>
  );
}
