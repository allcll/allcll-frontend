import type { ReactNode } from 'react';
import { WarningIcon } from '../../icons';
import Button from '../button/Button';
import Flex from '../flex/Flex';
import SupportingText from '../supportingText/SupportingText';

export type NoticeTone = 'error' | 'neutral';

export interface INoticeAction {
  label: string;
  href: string;
}

interface INoticeProps {
  /** error: 사용자가 고쳐야 하는 경우, neutral: 기다리거나 알아두면 되는 경우 */
  tone?: NoticeTone;
  title: ReactNode;
  children?: ReactNode;
  action?: INoticeAction;
  /** 입력칸이 aria-describedby 로 가리키는 설명 문단의 id 입니다. */
  descriptionId?: string;
}

// 글자는 대비 4.5, 아이콘은 3 을 넘는 단계를 골랐습니다.
const TONE_STYLE = {
  error: {
    box: 'bg-danger-50 border-danger-200',
    icon: 'text-danger-700',
    title: 'text-danger-700',
    buttonColor: 'danger',
  },
  neutral: {
    box: 'bg-gray-50 border-gray-200',
    icon: 'text-gray-700',
    title: 'text-text-200',
    buttonColor: 'primary',
  },
} as const;

/** 토스트와 달리 사라지지 않고 화면 안에 남는 안내입니다. role 은 호출부가 정합니다. */
function Notice({ tone = 'neutral', title, children, action, descriptionId }: INoticeProps) {
  const style = TONE_STYLE[tone];

  return (
    <Flex align="start" gap={2} className={`w-full rounded-md border p-3 ${style.box}`}>
      {/* 뜻은 문구가 전달하므로 읽지 않습니다. */}
      <WarningIcon aria-hidden="true" className={`w-4 h-4 mt-0.5 shrink-0 ${style.icon}`} />

      <Flex direction="column" gap={1} className="min-w-0 flex-1">
        <p className={`text-sm font-semibold break-keep ${style.title}`}>{title}</p>

        {children && (
          <SupportingText id={descriptionId} className="break-keep">
            {children}
          </SupportingText>
        )}

        {action && (
          <div className="mt-2">
            <Button asChild variant="solid" color={style.buttonColor} size="small">
              <a href={action.href} target="_blank" rel="noopener noreferrer" aria-label={`${action.label} (새 창)`}>
                {action.label}
              </a>
            </Button>
          </div>
        )}
      </Flex>
    </Flex>
  );
}

export default Notice;
