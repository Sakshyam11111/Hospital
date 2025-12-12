import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { DollarSign } from 'lucide-react';
import { billingService } from '../services/api';
import { Invoice, Payment } from '../types';

export function Billing() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        setLoading(true);
        const data = await billingService.getInvoices(user?.role === 'patient' ? user.id : undefined);
        setInvoices(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load invoices');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadInvoices();
    }
  }, [user]);

  const handlePayment = async (invoiceId: string, amount: number) => {
    try {
      setError(null);
      await billingService.recordPayment({
        invoice_id: invoiceId,
        amount,
        payment_method: 'credit_card',
        status: 'completed',
      });
      const updated = await billingService.getInvoices(user?.role === 'patient' ? user.id : undefined);
      setInvoices(updated || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading billing information...</div>;
  }

  const totalDue = invoices
    .filter((inv) => inv.status === 'pending' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + (inv.total_amount - (inv.paid_amount || 0)), 0);

  const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Billing</h1>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <p className="text-gray-600 text-sm">Total Paid</p>
            <p className="text-2xl font-bold text-green-600">${totalPaid.toFixed(2)}</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <p className="text-gray-600 text-sm">Amount Due</p>
            <p className="text-2xl font-bold text-red-600">${totalDue.toFixed(2)}</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <p className="text-gray-600 text-sm">Outstanding Invoices</p>
            <p className="text-2xl font-bold text-orange-600">{invoices.filter((inv) => inv.status === 'pending' || inv.status === 'overdue').length}</p>
          </CardBody>
        </Card>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12">
          <DollarSign size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No invoices found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {invoices.map((invoice) => (
            <Card key={invoice.id}>
              <CardHeader className={`${invoice.status === 'paid' ? 'bg-green-50' : invoice.status === 'overdue' ? 'bg-red-50' : 'bg-gray-50'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600">Invoice #{invoice.id.slice(0, 8)}</p>
                    <p className="text-xl font-semibold text-gray-900">${invoice.total_amount.toFixed(2)}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      invoice.status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : invoice.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : invoice.status === 'overdue'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {invoice.status}
                  </span>
                </div>
              </CardHeader>
              <CardBody>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Issued</p>
                    <p className="font-medium text-gray-900">{new Date(invoice.created_at).toLocaleDateString()}</p>
                  </div>
                  {invoice.due_date && (
                    <div>
                      <p className="text-sm text-gray-600">Due</p>
                      <p className="font-medium text-gray-900">{new Date(invoice.due_date).toLocaleDateString()}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">Paid</p>
                    <p className="font-medium text-gray-900">${(invoice.paid_amount || 0).toFixed(2)}</p>
                  </div>
                </div>

                {invoice.status !== 'paid' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handlePayment(invoice.id, invoice.total_amount - (invoice.paid_amount || 0))}
                  >
                    Pay Now
                  </Button>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
