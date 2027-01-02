import type { PeriodType } from '@allcll/common';

export interface IOperationPeriodDetail {
  operationType: PeriodType;
  startDate: string;
  endDate: string;
  message: string | null;
}

export interface IOperationPeriodsResponse {
  semesterCode: string | null;
  semesterKoreanName: string | null;
  operationPeriodDetailResponses: IOperationPeriodDetail[];
}
