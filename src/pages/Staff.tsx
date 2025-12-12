import React, { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Alert } from '../components/Alert';
import { Users } from 'lucide-react';
import { staffService, departmentService } from '../services/api';
import { UserProfile, Department } from '../types';

export function Staff() {
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [staffData, depts] = await Promise.all([
          staffService.getStaff(selectedDept || undefined),
          departmentService.getDepartments(),
        ]);
        setStaff(staffData || []);
        setDepartments(depts || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load staff');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedDept]);

  if (loading) {
    return <div className="text-center py-8">Loading staff...</div>;
  }

  const roleColors: Record<string, string> = {
    doctor: 'bg-blue-100 text-blue-800',
    nurse: 'bg-green-100 text-green-800',
    lab_tech: 'bg-purple-100 text-purple-800',
    pharmacist: 'bg-orange-100 text-orange-800',
    receptionist: 'bg-gray-100 text-gray-800',
    admin: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Staff Directory</h1>

      {error && <Alert type="error" message={error} />}

      <Card>
        <CardBody>
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Department</label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </CardBody>
      </Card>

      {staff.length === 0 ? (
        <div className="text-center py-12">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No staff found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((member) => (
            <Card key={member.id}>
              <CardBody>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{member.full_name}</h3>
                    <p className="text-sm text-gray-600">{member.phone}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${roleColors[member.role] || 'bg-gray-100'}`}>
                    {member.role.replace('_', ' ')}
                  </span>
                </div>

                {member.license_number && (
                  <div className="text-sm text-gray-600 mb-2">
                    <p className="font-medium">License: {member.license_number}</p>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-200">
                  <p className={`text-xs font-medium ${member.is_active ? 'text-green-600' : 'text-red-600'}`}>
                    {member.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
