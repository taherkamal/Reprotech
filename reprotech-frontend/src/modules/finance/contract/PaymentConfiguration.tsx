import React from 'react';
import { CreditCard, ArrowLeft, ArrowRight } from 'lucide-react';

interface PaymentInfo {
  prepaymentPercentage: number;
  postpaymentPercentage: number;
  installments: number;
  paymentMethod: string;
  creditLimit: number;
}

interface PaymentConfigurationProps {
  paymentInfo: PaymentInfo;
  onPaymentInfoChange: (paymentInfo: PaymentInfo) => void;
  contractTotal: number;
  onNext: () => void;
  onPrevious: () => void;
  formatCurrency: (amount: number) => string;
}

const PaymentConfiguration: React.FC<PaymentConfigurationProps> = ({
  paymentInfo,
  onPaymentInfoChange,
  contractTotal,
  onNext,
  onPrevious,
  formatCurrency
}) => {
  const handleInputChange = (field: keyof PaymentInfo, value: number | string) => {
    const updatedPaymentInfo = { ...paymentInfo, [field]: value };
    
    // Auto-adjust percentages
    if (field === 'prepaymentPercentage') {
      updatedPaymentInfo.postpaymentPercentage = 100 - (value as number);
    } else if (field === 'postpaymentPercentage') {
      updatedPaymentInfo.prepaymentPercentage = 100 - (value as number);
    }
    
    onPaymentInfoChange(updatedPaymentInfo);
  };

  const prepaymentAmount = (contractTotal * paymentInfo.prepaymentPercentage) / 100;
  const postpaymentAmount = (contractTotal * paymentInfo.postpaymentPercentage) / 100;
  const installmentAmount = postpaymentAmount / paymentInfo.installments;

  const paymentMethods = [
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'CASH', label: 'Cash' },
    { value: 'CHECK', label: 'Check' },
    { value: 'CREDIT_TERMS', label: 'Credit Terms' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <CreditCard className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-medium text-gray-900">Payment Configuration</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Configuration */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <select
              value={paymentInfo.paymentMethod}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {paymentMethods.map(method => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prepayment Percentage
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                value={paymentInfo.prepaymentPercentage}
                onChange={(e) => handleInputChange('prepaymentPercentage', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-3 top-2 text-gray-500">%</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postpayment Percentage
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                value={paymentInfo.postpaymentPercentage}
                onChange={(e) => handleInputChange('postpaymentPercentage', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-3 top-2 text-gray-500">%</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Installments
            </label>
            <input
              type="number"
              min="1"
              max="12"
              value={paymentInfo.installments}
              onChange={(e) => handleInputChange('installments', parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Credit Limit
            </label>
            <input
              type="number"
              min="0"
              value={paymentInfo.creditLimit}
              onChange={(e) => handleInputChange('creditLimit', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Payment Summary */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Payment Summary</h4>
          
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Contract Total:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(contractTotal)}</span>
            </div>
            
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Prepayment ({paymentInfo.prepaymentPercentage}%):</span>
                <span className="font-medium text-blue-600">{formatCurrency(prepaymentAmount)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Remaining ({paymentInfo.postpaymentPercentage}%):</span>
                <span className="font-medium text-green-600">{formatCurrency(postpaymentAmount)}</span>
              </div>
            </div>
            
            <div className="border-t pt-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Per Installment:</span>
                <span className="font-semibold text-gray-900">{formatCurrency(installmentAmount)}</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {paymentInfo.installments} installments of {formatCurrency(installmentAmount)} each
              </p>
            </div>
          </div>

          {/* Payment Schedule Preview */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-3">Payment Schedule</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">Due at signing:</span>
                <span className="font-medium text-blue-900">{formatCurrency(prepaymentAmount)}</span>
              </div>
              {Array.from({ length: paymentInfo.installments }, (_, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-blue-700">Installment {i + 1}:</span>
                  <span className="font-medium text-blue-900">{formatCurrency(installmentAmount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method Info */}
          <div className="bg-yellow-50 rounded-lg p-4">
            <h5 className="font-medium text-yellow-900 mb-2">Payment Method</h5>
            <p className="text-sm text-yellow-800">
              {paymentInfo.paymentMethod === 'BANK_TRANSFER' && 'Bank transfer details will be provided upon contract signing.'}
              {paymentInfo.paymentMethod === 'CREDIT_CARD' && 'Credit card payments will be processed securely.'}
              {paymentInfo.paymentMethod === 'CASH' && 'Cash payments must be made in person at our office.'}
              {paymentInfo.paymentMethod === 'CHECK' && 'Checks should be made payable to the company.'}
              {paymentInfo.paymentMethod === 'CREDIT_TERMS' && `Credit limit: ${formatCurrency(paymentInfo.creditLimit)}`}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrevious}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </button>
        <button
          onClick={onNext}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
        >
          Next: Contract Terms
          <ArrowRight className="h-4 w-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

export default PaymentConfiguration; 