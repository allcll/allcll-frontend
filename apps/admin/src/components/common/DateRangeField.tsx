import { Flex, Label, SupportingText } from '@allcll/allcll-ui';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { fromDateString, toDateString } from '@/utils/formatTime';

export interface IDateRange {
  startDate: string; // YYYY-MM-DD, 입력 전에는 빈 문자열
  endDate: string;
}

interface IDateRangeField {
  label: string;
  value: IDateRange;
  onChange: (value: IDateRange) => void;
  hint?: string;
  disabled?: boolean;
}

const DATE_FIELDS = [
  { key: 'startDate', name: '시작일' },
  { key: 'endDate', name: '종료일' },
] as const;

function DateRangeField({ label, value, onChange, hint, disabled }: IDateRangeField) {
  return (
    <div>
      <Flex gap={4}>
        {DATE_FIELDS.map(({ key, name }) => (
          <div key={key}>
            <Label className="block mb-1.5">
              {label} {name}
            </Label>
            <DatePicker
              selected={value[key] ? fromDateString(value[key]) : null}
              onChange={date => onChange({ ...value, [key]: date ? toDateString(date) : '' })}
              dateFormat="yyyy-MM-dd"
              placeholderText={`${name} 선택`}
              disabled={disabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
          </div>
        ))}
      </Flex>
      {hint && <SupportingText className="mt-1">{hint}</SupportingText>}
    </div>
  );
}

export default DateRangeField;
