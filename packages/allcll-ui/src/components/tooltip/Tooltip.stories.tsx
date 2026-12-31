import type { Meta, StoryObj } from '@storybook/react-vite';

import Tooltip from './Tooltip';

const meta = {
  title: 'Feedback/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '도움말 아이콘을 누르면 보조 설명을 말풍선으로 보여줍니다. 꼭 알아야 하는 정보는 툴팁에 숨기지 않고 화면에 바로 적습니다.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    children: { description: '말풍선 내용', control: 'text' },
    layer: { description: '겹침 순서(z-index 단계)', control: false },
    trigger: { description: '도움말 아이콘 대신 쓸 트리거(button). 넘기면 마우스를 올려도 열립니다.', control: false },
  },
  args: {
    children: '여석이 생기면 알림을 보내드려요.',
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const CustomTrigger: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '문장 속 용어에 설명을 붙일 때처럼 아이콘 대신 다른 요소를 트리거로 씁니다. 점선 밑줄로 눌러볼 수 있다는 걸 알리고, 마우스를 올리거나 눌러서 엽니다.',
      },
    },
  },
  args: {
    children: '공학교육인증 프로그램 이수자에게 추가되는 졸업요건',
    trigger: (
      <button type="button" className="font-semibold text-primary-500 underline decoration-dotted underline-offset-4">
        공학인증(ABEEK)
      </button>
    ),
  },
};
