import React, { useState } from 'react';
import { LedgerEntry } from '../types/ledgerTypes';
import FinanceLedgerTable from './FinanceLedgerTable';
import { ledgerService } from '../services/ledgerService';
import { Users, Plus, FileText, Download, TrendingUp } from 'lucide-react';

interface LedgerCustomerViewProps {
  onEntryClick?: (entry: LedgerEntry) => void;
  onEditEntry?: (entry: LedgerEntry) => void;
  onDeleteEntry?: (entryId: string) => void;
}

const LedgerCustomerView: React.FC<LedgerCustomerViewProps> = ({
  onEntryClick,
  onEditEntry,
  onDeleteEntry
}) => {
  const [showAddEntry, setShowAddEntry] = useState(false);

  const handleAddEntry = () => {
    setShowAddEntry(true);
  };

  const handleEntryClick = (entry: LedgerEntry) => {
    onEntryClick?.(entry);
  };

  const handleEditEntry = (entry: LedgerEntry) => {
    onEditEntry?.(entry);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        await ledgerService.deleteLedgerEntry(entryId);
        onDeleteEntry?.(entryId);
        // Refresh the table by triggering a re-render
        window.location.reload();
      } catch (error) {
        console.error('Error deleting entry:', error);
        alert('Error deleting entry');
      }
    }
  };

  const handleMarkAsPaid = async (entryId: string) => {
    try {
      await ledgerService.markAsPaid(entryId);
      // Refresh the table by triggering a re-render
      window.location.reload();
    } catch (error) {
      console.error('Error marking as paid:', error);
      alert('Error marking as paid');
    }
  };

  return (
    <div className="space-y-6">
      {/* Customer Specific Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Customer Ledger</h1>
              <p className="text-blue-100">
                Track customer transactions, outstanding balances, and account receivables
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleAddEntry}
              className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Entry
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              <FileText className="w-4 h-4" />
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Outstanding Invoices</p>
              <p className="text-lg font-semibold text-gray-900">View All</p>
            </div>
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Payment Reminders</p>
              <p className="text-lg font-semibold text-gray-900">Send</p>
            </div>
            <Download className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Customer Analytics</p>
              <p className="text-lg font-semibold text-gray-900">View Trends</p>
            </div>
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <FinanceLedgerTable
        entityType="Customer"
        showTabs={false}
        title="Customer Transactions"
        onEntryClick={handleEntryClick}
        onEditEntry={handleEditEntry}
        onDeleteEntry={handleDeleteEntry}
        allowActions={true}
      />

      {/* Customer-specific notes */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Customer Ledger Notes</h3>
        <div className="text-sm text-blue-800 space-y-1">
          <p>• <strong>Debit entries</strong> represent amounts owed by customers (invoices, services)</p>
          <p>• <strong>Credit entries</strong> represent payments received from customers</p>
          <p>• <strong>Balance</strong> shows current amount owed by each customer</p>
          <p>• <strong>Overdue entries</strong> are highlighted in red and show days past due</p>
        </div>
      </div>
    </div>
  );
};

export default LedgerCustomerView; 