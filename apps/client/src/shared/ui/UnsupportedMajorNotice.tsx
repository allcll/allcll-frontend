import { Tooltip } from '@allcll/allcll-ui';

/** 졸업요건 검사가 지원하지 않는 항목입니다. 지원 범위가 바뀌면 여기만 고치면 화면 전체가 함께 바뀝니다. */
const UNSUPPORTED_GROUPS = [
  { label: '지원하지 않는 대상', items: ['전과', '편입', '부전공', '연계/융합전공'] },
  { label: '지원하지 않는 졸업요건', items: ['ABEEK', '예체능 졸업작품', '외국인(TOPIK)', '복수전공 특수 조건'] },
];

const TOOLTIP_DESCRIPTION =
  '업로드가 실패하거나 결과가 실제 졸업요건과 다르게 표시될 수 있어요. 결과는 참고용으로 확인해 주세요. 지원 여부는 검토 중입니다.';

interface UnsupportedMajorNoticeProps {
  variant?: 'default' | 'compact';
}

function UnsupportedMajorNotice({ variant = 'default' }: UnsupportedMajorNoticeProps) {
  if (variant === 'compact') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
        지원하지 않는 항목 안내
        <Tooltip>
          <span className="flex flex-col gap-2 break-keep">
            {UNSUPPORTED_GROUPS.map(({ label, items }) => (
              <span key={label}>
                {label}: <span className="font-semibold text-primary-500">{items.join('·')}</span>
              </span>
            ))}
            <span>{TOOLTIP_DESCRIPTION}</span>
          </span>
        </Tooltip>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col gap-0.5 break-keep">
      {UNSUPPORTED_GROUPS.map(({ label, items }, index) => (
        <span key={label} className="inline-flex items-center gap-1">
          <span>
            ※ {label}: <span className="font-semibold text-primary-500">{items.join('·')}</span>
          </span>
          {index === 0 && (
            <Tooltip>
              <span className="break-keep">{TOOLTIP_DESCRIPTION}</span>
            </Tooltip>
          )}
        </span>
      ))}
    </span>
  );
}

export default UnsupportedMajorNotice;
