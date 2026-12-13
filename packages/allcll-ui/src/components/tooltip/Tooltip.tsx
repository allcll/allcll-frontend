import React, { useRef, useState } from 'react';
import * as RadixPopover from '@radix-ui/react-popover';
import { HelpIcon } from '../../icons';
import { Z_INDEX, type ZIndexLayer } from '../../../zIndex';

interface ITooltip {
  children: React.ReactNode;
  layer?: ZIndexLayer;
  /**
   * 도움말 아이콘 대신 쓸 트리거입니다. 키보드로도 열리도록 button 을 넘기세요.
   * 넘기면 마우스를 올렸을 때도 열립니다. 터치와 키보드는 아이콘처럼 눌러서 엽니다.
   */
  trigger?: React.ReactElement;
}

function Tooltip({ children, layer = 'popover', trigger }: ITooltip) {
  const [isOpen, setIsOpen] = useState(false);
  // 마우스를 올려 연 상태에서 클릭하면 Radix 가 닫으려 해서, 올려 둔 동안은 닫지 않습니다.
  const isHoveringRef = useRef(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isHoveringRef.current) return;
    setIsOpen(nextOpen);
  };

  const hoverHandlers = trigger
    ? {
        onPointerEnter: (event: React.PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          isHoveringRef.current = true;
          setIsOpen(true);
        },
        onPointerLeave: (event: React.PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          isHoveringRef.current = false;
          setIsOpen(false);
        },
      }
    : {};

  return (
    <RadixPopover.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <RadixPopover.Trigger asChild {...hoverHandlers}>
          {trigger}
        </RadixPopover.Trigger>
      ) : (
        <RadixPopover.Trigger
          aria-label="도움말"
          className="flex rounded-md text-gray-400 transition-colors hover:text-gray-600 data-[state=open]:text-gray-600"
        >
          <HelpIcon className="w-4 h-4" />
        </RadixPopover.Trigger>
      )}

      <RadixPopover.Portal>
        <RadixPopover.Content
          side="top"
          sideOffset={8}
          collisionPadding={8}
          className="w-64 p-3 rounded bg-gray-900 text-white text-center outline-none"
          style={{ zIndex: Z_INDEX[layer] }}
        >
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}

export default Tooltip;
