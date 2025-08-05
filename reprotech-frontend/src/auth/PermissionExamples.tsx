import React from 'react';
import { 
  usePermissions, 
  useModulePermissions, 
  useConditionalRender,
  PermissionGate,
  withPermissions,
  PermissionDebugger,
  UserRole
} from './index';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  Settings, 
  Users, 
  Shield,
  Eye,
  Plus,
  AlertTriangle
} from 'lucide-react';

/**
 * Example component showing all permission patterns
 */
export const PermissionExamples: React.FC = () => {
  const permissions = usePermissions();
  const animalPermissions = useModulePermissions('animals');
  const { renderIf, renderIfAny, renderIfAll } = useConditionalRender();

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold mb-6">Permission System Examples</h1>

      {/* Basic Permission Gate Examples */}
      <Card>
        <CardHeader>
          <CardTitle>1. Basic Permission Gates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {/* Edit Permission */}
            <PermissionGate permission="canEdit">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit (canEdit)
              </Button>
            </PermissionGate>

            {/* Delete Permission */}
            <PermissionGate permission="canDelete">
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete (canDelete)
              </Button>
            </PermissionGate>

            {/* Export Permission */}
            <PermissionGate permission="canExport">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export (canExport)
              </Button>
            </PermissionGate>

            {/* Import Permission */}
            <PermissionGate permission="canImport">
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Import (canImport)
              </Button>
            </PermissionGate>

            {/* Admin Only */}
            <PermissionGate permission="canAccessAdmin">
              <Button variant="default" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            </PermissionGate>
          </div>
        </CardContent>
      </Card>

      {/* Role-based Permission Examples */}
      <Card>
        <CardHeader>
          <CardTitle>2. Role-based Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {/* Admin Only */}
            <PermissionGate requiredRole={UserRole.ADMIN}>
              <Button variant="destructive" size="sm">
                <Shield className="h-4 w-4 mr-2" />
                Admin Only
              </Button>
            </PermissionGate>

            {/* Veterinarian and Admin */}
            <PermissionGate requiredRole={[UserRole.ADMIN, UserRole.VETERINARIAN]}>
              <Button variant="default" size="sm">
                <Users className="h-4 w-4 mr-2" />
                Vet/Admin Only
              </Button>
            </PermissionGate>

            {/* Lab Technician */}
            <PermissionGate requiredRole={UserRole.LAB_TECHNICIAN}>
              <Button variant="outline" size="sm">
                Lab Tech Only
              </Button>
            </PermissionGate>

            {/* Multiple Roles */}
            <PermissionGate requiredRole={[UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.LAB_TECHNICIAN]}>
              <Button variant="outline" size="sm">
                Staff Only
              </Button>
            </PermissionGate>
          </div>
        </CardContent>
      </Card>

      {/* Module-specific Permission Examples */}
      <Card>
        <CardHeader>
          <CardTitle>3. Module-specific Permissions (Animals)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <PermissionGate module="animals" modulePermission="canView">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                View Animals
              </Button>
            </PermissionGate>

            <PermissionGate module="animals" modulePermission="canEdit">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit Animals
              </Button>
            </PermissionGate>

            <PermissionGate module="animals" modulePermission="canDelete">
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Animals
              </Button>
            </PermissionGate>

            <PermissionGate module="animals" modulePermission="canManage">
              <Button variant="default" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Manage Animals
              </Button>
            </PermissionGate>
          </div>
        </CardContent>
      </Card>

      {/* Conditional Rendering Hook Examples */}
      <Card>
        <CardHeader>
          <CardTitle>4. useConditionalRender Hook Examples</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {renderIf('canManageUsers', (
              <div className="p-3 bg-blue-50 border-l-4 border-blue-400">
                <p className="text-blue-700">✓ You can manage users</p>
              </div>
            ))}

            {renderIfAny(['canAccessLab', 'canAccessVet'], (
              <div className="p-3 bg-green-50 border-l-4 border-green-400">
                <p className="text-green-700">✓ You have clinical access (Lab or Vet)</p>
              </div>
            ))}

            {renderIfAll(['canEdit', 'canDelete'], (
              <div className="p-3 bg-purple-50 border-l-4 border-purple-400">
                <p className="text-purple-700">✓ You have full edit and delete permissions</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Fallback Examples */}
      <Card>
        <CardHeader>
          <CardTitle>5. Permission Gates with Fallbacks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <PermissionGate 
              permission="canManageFinancials"
              fallback={
                <div className="p-3 bg-red-50 border border-red-200 rounded">
                  <div className="flex items-center text-red-600">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <span>Finance access restricted to Admins only</span>
                  </div>
                </div>
              }
              showFallback={true}
            >
              <Button variant="default">
                Access Financial Data
              </Button>
            </PermissionGate>

            <PermissionGate 
              permission="canAccessDevTools"
              fallback={
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="flex items-center text-yellow-600">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <span>Developer tools require Admin privileges</span>
                  </div>
                </div>
              }
              showFallback={true}
            >
              <Button variant="outline">
                Developer Tools
              </Button>
            </PermissionGate>
          </div>
        </CardContent>
      </Card>

      {/* Complex Permission Logic */}
      <Card>
        <CardHeader>
          <CardTitle>6. Complex Permission Logic</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Show different content based on multiple permission combinations */}
            {permissions.canAccessAdmin && permissions.canManageUsers ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded">
                <h4 className="font-semibold text-red-800">Full Administrative Access</h4>
                <p className="text-red-600">You have complete system control</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="destructive">System Settings</Button>
                  <Button size="sm" variant="outline">User Management</Button>
                  <Button size="sm" variant="outline">Audit Logs</Button>
                </div>
              </div>
            ) : permissions.canAccessVet || permissions.canAccessLab ? (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                <h4 className="font-semibold text-blue-800">Clinical Access</h4>
                <p className="text-blue-600">You have access to clinical modules</p>
                <div className="mt-2 flex gap-2">
                  {permissions.canAccessVet && (
                    <Button size="sm" variant="outline">Veterinary Tools</Button>
                  )}
                  {permissions.canAccessLab && (
                    <Button size="sm" variant="outline">Laboratory Tools</Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                <h4 className="font-semibold text-gray-800">Limited Access</h4>
                <p className="text-gray-600">You have basic user permissions</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Permission Summary */}
      <Card>
        <CardHeader>
          <CardTitle>7. Current Permission Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div className="p-3 bg-gray-50 rounded">
              <h5 className="font-semibold mb-2">Basic Actions</h5>
              <div className="space-y-1 text-sm">
                <div className={permissions.canEdit ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canEdit ? '✓' : '✗'} Can Edit
                </div>
                <div className={permissions.canDelete ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canDelete ? '✓' : '✗'} Can Delete
                </div>
                <div className={permissions.canExport ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canExport ? '✓' : '✗'} Can Export
                </div>
              </div>
            </div>

            <div className="p-3 bg-gray-50 rounded">
              <h5 className="font-semibold mb-2">Module Access</h5>
              <div className="space-y-1 text-sm">
                <div className={animalPermissions.canView ? 'text-green-600' : 'text-red-600'}>
                  {animalPermissions.canView ? '✓' : '✗'} Animals (View)
                </div>
                <div className={animalPermissions.canEdit ? 'text-green-600' : 'text-red-600'}>
                  {animalPermissions.canEdit ? '✓' : '✗'} Animals (Edit)
                </div>
                <div className={permissions.canAccessLab ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canAccessLab ? '✓' : '✗'} Laboratory
                </div>
              </div>
            </div>

            <div className="p-3 bg-gray-50 rounded">
              <h5 className="font-semibold mb-2">Administrative</h5>
              <div className="space-y-1 text-sm">
                <div className={permissions.canAccessAdmin ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canAccessAdmin ? '✓' : '✗'} Admin Panel
                </div>
                <div className={permissions.canManageUsers ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canManageUsers ? '✓' : '✗'} User Management
                </div>
                <div className={permissions.canViewFinancials ? 'text-green-600' : 'text-red-600'}>
                  {permissions.canViewFinancials ? '✓' : '✗'} Financial Data
                </div>
              </div>
            </div>
          </div>

          {/* Permission Debugger */}
          <PermissionDebugger />
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * HOC Example - Admin-only button
 */
const AdminButton = withPermissions(
  ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <Button onClick={onClick} variant="destructive">
      {children}
    </Button>
  ),
  { requiredRole: UserRole.ADMIN }
);

/**
 * HOC Example - Lab access button
 */
const LabButton = withPermissions(
  ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <Button onClick={onClick} variant="outline">
      {children}
    </Button>
  ),
  { permission: 'canAccessLab' }
);

/**
 * Example usage of HOC components
 */
export const HOCExamples: React.FC = () => {
  return (
    <div className="space-y-4 p-6">
      <h2 className="text-2xl font-bold">HOC Permission Examples</h2>
      
      <div className="flex gap-2">
        <AdminButton onClick={() => alert('Admin action!')}>
          Admin Action
        </AdminButton>
        
        <LabButton onClick={() => alert('Lab action!')}>
          Lab Action
        </LabButton>
      </div>
    </div>
  );
}; 