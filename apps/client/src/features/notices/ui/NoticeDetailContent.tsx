import { useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Badge, Flex, Heading } from '@allcll/allcll-ui';
import { type Notice, getNoticeLabel } from '@/entities/notices/model/notice';
import { formatDateLong } from '@allcll/common';
import MarkdownLink from '@/shared/ui/MarkdownLink';

interface NoticeDetailContentProps {
  notice: Notice;
  onNavigate?: () => void;
}

function NoticeDetailContent({ notice, onNavigate }: Readonly<NoticeDetailContentProps>) {
  const date = formatDateLong(notice.createdAt);

  const markdownComponents = useMemo<Components>(
    () => ({
      a: props => <MarkdownLink {...props} onInternalNavigate={onNavigate} />,
    }),
    [onNavigate],
  );

  return (
    <Flex direction="column" gap={4}>
      <Flex direction="column" gap={2} className="pb-4 border-b border-gray-100">
        <Heading level={3}>{notice.title}</Heading>
        <Flex align="center" gap={2}>
          <Badge color="primary" size="small">
            {getNoticeLabel(notice.operationType)}
          </Badge>
          <span className="text-xs text-gray-400">{date}</span>
        </Flex>
      </Flex>
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={markdownComponents}>
          {notice.content}
        </ReactMarkdown>
      </div>
    </Flex>
  );
}

export default NoticeDetailContent;
