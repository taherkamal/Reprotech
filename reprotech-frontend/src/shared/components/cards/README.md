# Shared Entity Summary Cards

This module provides reusable card components for displaying entity information across the application. Each card supports two display modes (compact/full), optional photos, and editing capabilities.

## Available Cards

- **AnimalCard** - Display animal information with species, breed, health status
- **CustomerCard** - Display customer/company information with contact details and business metrics
- **EmployeeCard** - Display employee information with department, role, and performance data
- **ItemCard** - Display inventory item information with stock levels and pricing

## Props Interface

All cards share the same base props:

```typescript
interface BaseCardProps {
  id: string;                           // Entity ID to fetch data
  displayMode: 'compact' | 'full';      // Card display style
  showPhoto: boolean;                   // Show avatar/image
  editable: boolean;                    // Show edit button
  onClick?: () => void;                 // Card click handler
  onEdit?: (entity: T) => void;         // Edit button handler
  className?: string;                   // Additional CSS classes
}
```

## Usage Examples

### 1. Dashboard Summary Cards

```tsx
import { AnimalCard, CustomerCard, EmployeeCard } from '@/shared/components/cards';

// Dashboard with compact cards
function DashboardSummary() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AnimalCard
        id="animal-123"
        displayMode="compact"
        showPhoto={true}
        editable={false}
        onClick={() => navigate(`/animals/animal-123`)}
      />
      
      <CustomerCard
        id="customer-456"
        displayMode="compact"
        showPhoto={true}
        editable={false}
        onClick={() => navigate(`/customers/customer-456`)}
      />
      
      <EmployeeCard
        id="employee-789"
        displayMode="compact"
        showPhoto={true}
        editable={false}
        onClick={() => navigate(`/employees/employee-789`)}
      />
    </div>
  );
}
```

### 2. Modal Preview

```tsx
import { AnimalCard } from '@/shared/components/cards';

function AnimalPreviewModal({ animalId, isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        <AnimalCard
          id={animalId}
          displayMode="full"
          showPhoto={true}
          editable={true}
          onEdit={(animal) => openEditForm(animal)}
          className="max-w-4xl"
        />
      </div>
    </Modal>
  );
}
```

### 3. Table Row Tooltips

```tsx
import { CustomerCard } from '@/shared/components/cards';
import { Tooltip } from '@/components/ui';

function CustomerTableRow({ customer }) {
  return (
    <tr>
      <td>
        <Tooltip
          content={
            <CustomerCard
              id={customer.id}
              displayMode="compact"
              showPhoto={true}
              editable={false}
              className="w-80"
            />
          }
        >
          <span className="cursor-help underline">
            {customer.name}
          </span>
        </Tooltip>
      </td>
      {/* Other cells */}
    </tr>
  );
}
```

### 4. Quick Action Cards

```tsx
import { ItemCard } from '@/shared/components/cards';

function InventoryQuickView() {
  const [selectedItems, setSelectedItems] = useState([]);
  
  return (
    <div className="space-y-4">
      <h3>Low Stock Items</h3>
      {lowStockItems.map((item) => (
        <ItemCard
          key={item.id}
          id={item.id}
          displayMode="compact"
          showPhoto={true}
          editable={true}
          onEdit={(item) => openReorderDialog(item)}
          onClick={() => setSelectedItems([...selectedItems, item.id])}
          className={selectedItems.includes(item.id) ? 'ring-2 ring-blue-500' : ''}
        />
      ))}
    </div>
  );
}
```

### 5. Search Results

```tsx
import { AnimalCard, CustomerCard, EmployeeCard, ItemCard } from '@/shared/components/cards';

function SearchResults({ results, searchType }) {
  const renderCard = (result) => {
    const cardProps = {
      id: result.id,
      displayMode: 'compact' as const,
      showPhoto: true,
      editable: false,
      onClick: () => navigate(`/${searchType}s/${result.id}`)
    };

    switch (searchType) {
      case 'animal':
        return <AnimalCard {...cardProps} />;
      case 'customer':
        return <CustomerCard {...cardProps} />;
      case 'employee':
        return <EmployeeCard {...cardProps} />;
      case 'item':
        return <ItemCard {...cardProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {results.map((result) => (
        <div key={result.id} className="animate-fadeIn">
          {renderCard(result)}
        </div>
      ))}
    </div>
  );
}
```

### 6. Profile Pages

```tsx
import { EmployeeCard } from '@/shared/components/cards';

function EmployeeProfile({ employeeId }) {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <EmployeeCard
        id={employeeId}
        displayMode="full"
        showPhoto={true}
        editable={true}
        onEdit={(employee) => setEditMode(true)}
        className="mb-8"
      />
      
      {/* Additional profile sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Performance history, projects, etc. */}
      </div>
    </div>
  );
}
```

## Card Features

### Display Modes

#### Compact Mode
- Single row layout
- Key information only
- Hover effects
- Quick actions
- Perfect for lists and dashboards

#### Full Mode
- Multi-section layout
- Comprehensive information
- Detailed breakdowns
- Professional presentation
- Ideal for modals and detail pages

### Visual Features

- **Status indicators** - Color-coded status badges
- **Visual icons** - Species, department, category specific icons
- **Progress bars** - Stock levels, performance metrics
- **Warning badges** - Alerts for low stock, expiring items, etc.
- **Gradient headers** - Unique color themes per card type
- **Responsive design** - Works on all screen sizes

### Interactive Features

- **Click navigation** - Card click to open detail pages
- **Edit buttons** - Quick access to edit forms
- **Hover tooltips** - Additional context on hover
- **Loading states** - Skeleton placeholders while fetching
- **Error handling** - Graceful error display

## Integration with Entity Validation

All cards automatically integrate with the `entityValidationService` to:

- Fetch entity data by ID
- Validate entity existence
- Handle loading and error states
- Cache responses for performance
- Display appropriate error messages

## Styling and Theming

Cards use consistent Tailwind CSS classes and can be customized:

```tsx
// Custom styling example
<AnimalCard
  id="animal-123"
  displayMode="compact"
  showPhoto={true}
  editable={false}
  className="border-2 border-blue-500 shadow-lg hover:shadow-xl"
/>
```

## Best Practices

1. **Use compact mode** for lists, dashboards, and previews
2. **Use full mode** for detailed views and modals
3. **Enable editing** only when user has permissions
4. **Show photos** when available for better UX
5. **Handle click events** for navigation
6. **Provide loading states** for better perceived performance
7. **Use consistent spacing** with className props

## Performance Considerations

- Cards implement entity caching to reduce API calls
- Loading states prevent layout shifts
- Lazy loading can be implemented for long lists
- Images are optimized and use proper sizing
- Error boundaries handle component failures gracefully 