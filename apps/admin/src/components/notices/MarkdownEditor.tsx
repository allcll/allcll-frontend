import { useRef, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { MarkdownLink } from '@allcll/common';
import {
  Label,
  Flex,
  TextBoldIcon,
  TextItalicIcon,
  CodeIcon,
  LinkIcon,
  ListBulletedIcon,
  ListNumberedIcon,
  QuotesIcon,
  Tabs,
} from '@allcll/allcll-ui';
import ToolbarButton from '@/components/notices/ToolbarButton';

type EditorTab = 'write' | 'preview';

const markdownComponents: Components = {
  a: MarkdownLink,
};

interface IMarkdownEditorProps {
  content: string;
  maxLength: number;
  onChange: (value: string) => void;
}

function MarkdownEditor({ content, maxLength, onChange }: IMarkdownEditorProps) {
  const [tab, setTab] = useState<EditorTab>('write');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const warnLength = Math.floor(maxLength * 0.9);

  const handleContentChange = (v: string) => {
    if (v.length <= maxLength) onChange(v);
  };

  const insertMarkdown = (before: string, after = '', placeholder = '', linePrefix = false) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    if (linePrefix) {
      const lineStart = content.lastIndexOf('\n', start - 1) + 1;
      const newContent = content.slice(0, lineStart) + before + content.slice(lineStart);
      handleContentChange(newContent);
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(start + before.length, end + before.length);
      });
      return;
    }

    const selected = content.slice(start, end) || placeholder;
    const newContent = content.slice(0, start) + before + selected + after + content.slice(end);
    handleContentChange(newContent);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  const charCount = content.length;
  const charCountClass =
    charCount > maxLength
      ? 'text-danger-600 font-semibold'
      : charCount > warnLength
        ? 'text-amber-600'
        : 'text-gray-400';

  return (
    <Flex direction="column" gap={1.5}>
      <Label>내용</Label>

      <div className="flex flex-col border border-gray-300 rounded-lg overflow-hidden">
        <Tabs value={tab} onValueChange={value => setTab(value as EditorTab)}>
          <Tabs.List aria-label="편집 모드" className="bg-gray-50">
            <Tabs.Tab value="write">Write</Tabs.Tab>
            <Tabs.Tab value="preview">Preview</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="write">
            {/* 툴바 */}
            <div className="flex items-center gap-0.5 px-2 py-1.5 bg-gray-50 border-b border-gray-200">
              <ToolbarButton title="굵게 (Bold)" onClick={() => insertMarkdown('**', '**')}>
                <TextBoldIcon />
              </ToolbarButton>
              <ToolbarButton title="기울임 (Italic)" onClick={() => insertMarkdown('*', '*')}>
                <TextItalicIcon />
              </ToolbarButton>
              <div className="w-px h-4 bg-gray-300 mx-1" />
              <ToolbarButton title="코드 (Code)" onClick={() => insertMarkdown('`', '`')}>
                <CodeIcon />
              </ToolbarButton>
              <ToolbarButton title="링크 (Link)" onClick={() => insertMarkdown('[', '](url)')}>
                <LinkIcon />
              </ToolbarButton>
              <div className="w-px h-4 bg-gray-300 mx-1" />
              <ToolbarButton title="인용" onClick={() => insertMarkdown('> ', '', '', true)}>
                <QuotesIcon />
              </ToolbarButton>
              <ToolbarButton title="목록" onClick={() => insertMarkdown('- ', '', '', true)}>
                <ListBulletedIcon />
              </ToolbarButton>
              <ToolbarButton title="번호 목록" onClick={() => insertMarkdown('1. ', '', '', true)}>
                <ListNumberedIcon />
              </ToolbarButton>
            </div>
            <textarea
              ref={textareaRef}
              value={content}
              onChange={e => handleContentChange(e.target.value)}
              onKeyDown={e => {
                const ta = e.currentTarget;
                const start = ta.selectionStart;
                const end = ta.selectionEnd;

                if (e.key === 'Tab') {
                  e.preventDefault();
                  const newContent = content.slice(0, start) + '  ' + content.slice(end);
                  handleContentChange(newContent);
                  requestAnimationFrame(() => {
                    ta.setSelectionRange(start + 2, start + 2);
                  });
                }

                if (e.key === 'Enter') {
                  const lineStart = content.lastIndexOf('\n', start - 1) + 1;
                  const currentLine = content.slice(lineStart, start);

                  const unorderedMatch = currentLine.match(/^(\s*)-\s/);
                  const orderedMatch = currentLine.match(/^(\s*)(\d+)\.\s/);

                  if (unorderedMatch) {
                    const indent = unorderedMatch[1];
                    const isEmptyItem = currentLine.trim() === '-';
                    if (isEmptyItem) {
                      e.preventDefault();
                      const newContent = content.slice(0, lineStart) + content.slice(start);
                      handleContentChange(newContent);
                      requestAnimationFrame(() => {
                        ta.setSelectionRange(lineStart, lineStart);
                      });
                    } else {
                      e.preventDefault();
                      const insertion = `\n${indent}- `;
                      const newContent = content.slice(0, start) + insertion + content.slice(end);
                      handleContentChange(newContent);
                      requestAnimationFrame(() => {
                        ta.setSelectionRange(start + insertion.length, start + insertion.length);
                      });
                    }
                  } else if (orderedMatch) {
                    const indent = orderedMatch[1];
                    const num = parseInt(orderedMatch[2], 10);
                    const isEmptyItem = currentLine.trim() === `${num}.`;
                    if (isEmptyItem) {
                      e.preventDefault();
                      const newContent = content.slice(0, lineStart) + content.slice(start);
                      handleContentChange(newContent);
                      requestAnimationFrame(() => {
                        ta.setSelectionRange(lineStart, lineStart);
                      });
                    } else {
                      e.preventDefault();
                      const insertion = `\n${indent}${num + 1}. `;
                      const newContent = content.slice(0, start) + insertion + content.slice(end);
                      handleContentChange(newContent);
                      requestAnimationFrame(() => {
                        ta.setSelectionRange(start + insertion.length, start + insertion.length);
                      });
                    }
                  }
                }
              }}
              placeholder="내용을 입력하세요..."
              className="w-full px-4 py-3 text-sm placeholder-gray-400 resize-none focus:outline-none leading-relaxed min-h-[480px]"
            />
          </Tabs.Panel>

          <Tabs.Panel value="preview" className="min-h-[480px] px-5 py-4">
            {content.trim() ? (
              <div className="prose max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={markdownComponents}>
                  {content}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">미리보기할 내용이 없습니다.</p>
            )}
          </Tabs.Panel>
        </Tabs>
      </div>

      <Flex align="center" justify="end" className="text-xs">
        <span className={charCountClass}>
          {charCount.toLocaleString()} / {maxLength.toLocaleString()}자
        </span>
      </Flex>
    </Flex>
  );
}

export default MarkdownEditor;
