import { useId } from 'react';
import { Flex, Label, Toggle } from '@allcll/allcll-ui';

interface IControlRow {
  label: string;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export default function ControlRow({ label, checked, onToggle, disabled }: IControlRow) {
  const toggleId = useId();

  return (
    <Flex justify="between" align="center" className="w-full">
      <Label htmlFor={toggleId}>{label}</Label>
      <Toggle id={toggleId} checked={checked} disabled={disabled} onCheckedChange={() => onToggle()} />
    </Flex>
  );
}
