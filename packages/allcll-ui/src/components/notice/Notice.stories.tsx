import { Fragment } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import Notice from './Notice';

const LEVELS = ['info', 'error'] as const;

const meta = {
  title: 'Feedback/Notice',
  component: Notice,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '토스트와 달리 사라지지 않고 화면 안에 남는 안내입니다. 기다리거나 알아두면 되는 내용은 info, 사용자가 고쳐야 하는 문제는 error 로 표시합니다. 포털로 나가야만 풀리는 경우처럼 다음 행동이 정해져 있으면 버튼을 붙입니다.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    level: { description: '안내 단계', control: 'radio', options: LEVELS },
    title: { description: '제목', control: 'text' },
    children: { description: '설명 문구', control: 'text' },
    action: { description: '새 창으로 여는 링크 버튼 (label, href)', control: 'object' },
    descriptionId: { description: '입력칸이 aria-describedby 로 가리키는 설명 문단의 id', control: 'text' },
  },
  args: {
    level: 'info',
    title: '세종대 포털 응답 없음',
    children: '현재 세종대 포털에서 응답을 받아올 수 없습니다. 잠시 후 다시 시도해주세요.',
  },
  decorators: [
    Story => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Notice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Levels: Story = {
  parameters: {
    docs: {
      canvas: { sourceState: 'none' },
      description: { story: '안내 단계별 모습입니다.' },
    },
  },
  argTypes: {
    level: { control: false },
  },
  render: args => (
    <div className="grid grid-cols-[auto_1fr] items-start gap-4">
      {LEVELS.map(level => (
        <Fragment key={level}>
          <span className="text-xs text-gray-500">{level}</span>
          <Notice {...args} level={level} />
        </Fragment>
      ))}
    </div>
  ),
};

export const WithAction: Story = {
  parameters: {
    docs: {
      description: { story: '포털에서 해결해야 하는 경우처럼 다음 행동이 정해져 있으면 버튼을 붙입니다.' },
    },
  },
  args: {
    level: 'error',
    title: '비밀번호 변경 필요',
    children: '세종대 포털에서 비밀번호 변경 후 다시 시도해주세요.',
    action: { label: '세종대 포털로 이동', href: 'https://portal.sejong.ac.kr' },
  },
};

export const TitleOnly: Story = {
  parameters: {
    docs: {
      description: { story: '설명 없이 제목만 보여줄 수도 있습니다.' },
    },
  },
  args: {
    children: undefined,
    title: '네트워크 연결 없음',
  },
};
