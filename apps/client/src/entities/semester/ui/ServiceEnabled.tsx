import React from 'react';
import { LoadingState } from '@allcll/allcll-ui';
import useServiceStatus from '@/entities/semester/model/useServiceStatus.ts';
import ServiceClosed from '@/entities/semester/ui/ServiceClosed.tsx';

interface IServiceEnabled {
  serviceId: string;
  children: React.ReactNode;
}

function ServiceEnabled({ serviceId, children }: IServiceEnabled) {
  const { status, semester, error } = useServiceStatus(serviceId);

  if (error) {
    console.error('Semester service error:', error);
  }

  if (status === 'loading') {
    return (
      <div className="flex-1">
        <LoadingState title="페이지를 불러오는 중입니다." className="py-24" />
      </div>
    );
  }

  if (status === 'closed' && semester) return <ServiceClosed data={semester} />;

  return children;
}

export default ServiceEnabled;
