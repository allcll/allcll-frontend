import { Fragment } from 'react';
import { Tooltip } from '@allcll/allcll-ui';
import { UNSUPPORTED_TARGET_NAMES } from '@/shared/config/unsupported';

interface UnsupportedItem {
  name: string;
  /** 툴팁에 보여줄 용어 설명입니다. 낯선 용어에만 붙입니다. */
  meaning?: string;
}

interface UnsupportedGroup {
  label: string;
  items: UnsupportedItem[];
  description: string;
}

/** 졸업요건 검사가 지원하지 않는 항목입니다. 지원 범위가 바뀌면 여기만 고치면 화면 전체가 함께 바뀝니다. */
const UNSUPPORTED_GROUPS: UnsupportedGroup[] = [
  {
    label: '지원하지 않는 대상',
    items: UNSUPPORTED_TARGET_NAMES.map(name => ({ name })),
    description:
      '업로드가 실패하거나 결과가 실제 졸업요건과 다르게 표시될 수 있어요. 결과는 참고용으로 확인해 주세요. 지원 여부는 검토 중입니다.',
  },
  {
    label: '지원하지 않는 졸업요건',
    items: [
      { name: '공학인증(ABEEK)', meaning: '공학교육인증 프로그램 이수자에게 추가되는 졸업요건' },
      { name: '예체능 졸업작품', meaning: '예체능 계열 학과의 졸업작품·졸업연주·졸업공연 등' },
      { name: '외국인 한국어능력(TOPIK)', meaning: '외국인 학생에게 요구되는 한국어능력시험 기준' },
      {
        name: '일부 학과 복수전공 예외 기준',
        meaning: '건축학·교직·계약학과 등 일부 학과에 따로 정해진 복수전공 기준',
      },
    ],
    description:
      'ALLCLL에서는 이 졸업요건의 충족 여부를 판단하지 않아요. 다른 졸업요건을 모두 충족해도 이 요건 때문에 졸업이 어려울 수 있으니 따로 확인해 주세요.',
  },
];

function UnsupportedMajorNotice() {
  return (
    <span className="inline-flex flex-col gap-0.5 break-keep">
      {UNSUPPORTED_GROUPS.map(({ label, items, description }) => (
        <span key={label} className="inline-flex items-center gap-1">
          <span>
            ※ {label}:{' '}
            {items.map(({ name, meaning }, index) => (
              <Fragment key={name}>
                {index > 0 && <span className="font-semibold text-primary-500">·</span>}
                {meaning ? (
                  <Tooltip
                    trigger={
                      <button
                        type="button"
                        className="font-semibold text-primary-500 underline decoration-dotted underline-offset-4"
                      >
                        {name}
                      </button>
                    }
                  >
                    <span className="break-keep">{meaning}</span>
                  </Tooltip>
                ) : (
                  <span className="font-semibold text-primary-500">{name}</span>
                )}
              </Fragment>
            ))}
          </span>
          <Tooltip>
            <span className="break-keep">{description}</span>
          </Tooltip>
        </span>
      ))}
    </span>
  );
}

export default UnsupportedMajorNotice;
