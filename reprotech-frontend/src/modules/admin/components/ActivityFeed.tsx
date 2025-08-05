import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { UserActivity } from '../types/adminTypes';

interface ActivityFeedProps {
  activities: UserActivity[];
  loading: boolean;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, loading }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600">Activity feed coming soon...</p>
      </CardContent>
    </Card>
  );
}; 