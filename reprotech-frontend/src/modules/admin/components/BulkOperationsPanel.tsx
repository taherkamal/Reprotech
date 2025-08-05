import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface BulkOperationsPanelProps {
  selectedUsers: string[];
  onClose?: () => void;
  onOperation?: (operation: any) => void;
}

export const BulkOperationsPanel: React.FC<BulkOperationsPanelProps> = ({ 
  selectedUsers, 
  onClose, 
  onOperation 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Operations ({selectedUsers.length} users selected)</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600">Bulk operations panel coming soon...</p>
      </CardContent>
    </Card>
  );
}; 