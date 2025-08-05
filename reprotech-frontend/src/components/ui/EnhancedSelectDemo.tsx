import React, { useState } from 'react';
import { EnhancedSelectWithCustom } from './EnhancedSelectWithCustom';

export const EnhancedSelectDemo: React.FC = () => {
  const [customerType, setCustomerType] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [color, setColor] = useState('');

  const customerTypeOptions = [
    { value: 'Farm', label: 'Farm' },
    { value: 'Research Center', label: 'Research Center' },
    { value: 'Veterinary Clinic', label: 'Veterinary Clinic' },
    { value: 'Government Agency', label: 'Government Agency' },
    { value: 'Individual', label: 'Individual' }
  ];

  const categoryOptions = [
    { value: 'Standard', label: 'Standard' },
    { value: 'Premium', label: 'Premium' },
    { value: 'VIP', label: 'VIP' },
    { value: 'Research', label: 'Research' }
  ];

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
    { value: 'SUSPENDED', label: 'Suspended' },
    { value: 'PENDING', label: 'Pending' }
  ];

  const industryOptions = [
    { value: 'Agriculture', label: 'Agriculture' },
    { value: 'Biotechnology', label: 'Biotechnology' },
    { value: 'Research', label: 'Research' },
    { value: 'Veterinary', label: 'Veterinary' },
    { value: 'Government', label: 'Government' }
  ];

  const companySizeOptions = [
    { value: 'Small', label: 'Small (1-50 employees)' },
    { value: 'Medium', label: 'Medium (51-200 employees)' },
    { value: 'Large', label: 'Large (201+ employees)' }
  ];

  const colorOptions = [
    { value: 'Black', label: 'Black' },
    { value: 'White', label: 'White' },
    { value: 'Brown', label: 'Brown' },
    { value: 'Gray', label: 'Gray' },
    { value: 'Cream', label: 'Cream' },
    { value: 'Spotted', label: 'Spotted' },
    { value: 'Striped', label: 'Striped' }
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Enhanced Select Component Demo
        </h1>
        <p className="text-gray-600 mb-6">
          This demo showcases the enhanced select component that allows users to add custom values to dropdown fields.
          Click on any dropdown and use the "Add custom value" option to add your own entries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Customer Information Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
            Customer Information
          </h2>
          
          <EnhancedSelectWithCustom
            label="Customer Type"
            value={customerType}
            onChange={setCustomerType}
            options={customerTypeOptions}
            placeholder="Select customer type..."
            allowCustom={true}
            customPlaceholder="Add custom customer type..."
            helpText="Select from predefined types or add your own"
          />

          <EnhancedSelectWithCustom
            label="Category"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
            placeholder="Select category..."
            allowCustom={true}
            customPlaceholder="Add custom category..."
            helpText="Select from predefined categories or add your own"
          />

          <EnhancedSelectWithCustom
            label="Status"
            value={status}
            onChange={setStatus}
            options={statusOptions}
            placeholder="Select status..."
            allowCustom={true}
            customPlaceholder="Add custom status..."
            helpText="Select from predefined statuses or add your own"
          />
        </div>

        {/* Business Information Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
            Business Information
          </h2>
          
          <EnhancedSelectWithCustom
            label="Industry"
            value={industry}
            onChange={setIndustry}
            options={industryOptions}
            placeholder="Select industry..."
            allowCustom={true}
            customPlaceholder="Add custom industry..."
            helpText="Select from predefined industries or add your own"
          />

          <EnhancedSelectWithCustom
            label="Company Size"
            value={companySize}
            onChange={setCompanySize}
            options={companySizeOptions}
            placeholder="Select company size..."
            allowCustom={true}
            customPlaceholder="Add custom company size..."
            helpText="Select from predefined sizes or add your own"
          />

          <EnhancedSelectWithCustom
            label="Animal Color"
            value={color}
            onChange={setColor}
            options={colorOptions}
            placeholder="Select color..."
            allowCustom={true}
            customPlaceholder="Add custom color..."
            helpText="Select from predefined colors or add your own"
          />
        </div>
      </div>

      {/* Current Values Display */}
      <div className="mt-12 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Current Selected Values</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Customer Type:</span>
            <span className="ml-2 text-gray-900">{customerType || 'Not selected'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Category:</span>
            <span className="ml-2 text-gray-900">{category || 'Not selected'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Status:</span>
            <span className="ml-2 text-gray-900">{status || 'Not selected'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Industry:</span>
            <span className="ml-2 text-gray-900">{industry || 'Not selected'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Company Size:</span>
            <span className="ml-2 text-gray-900">{companySize || 'Not selected'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Color:</span>
            <span className="ml-2 text-gray-900">{color || 'Not selected'}</span>
          </div>
        </div>
      </div>

      {/* Features List */}
      <div className="mt-8 p-6 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-4">Component Features</h3>
        <ul className="space-y-2 text-sm text-blue-700">
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Search Functionality:</strong> Type to search through existing options
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Custom Value Addition:</strong> Add new values not in the predefined list
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Custom Value Management:</strong> Remove custom values with the X button
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Visual Indicators:</strong> Custom values are marked with a "Custom" badge
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Keyboard Navigation:</strong> Use Enter to add custom values, Escape to close
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Maximum Limit:</strong> Limit the number of custom options (default: 10)
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            <strong>Error Handling:</strong> Proper validation and error states
          </li>
        </ul>
      </div>
    </div>
  );
}; 
