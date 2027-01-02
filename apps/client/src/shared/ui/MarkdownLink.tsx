import type { ComponentPropsWithoutRef } from 'react';
import type { ExtraProps } from 'react-markdown';
import { Link } from 'react-router-dom';
import { resolveLink, useAppRoutes } from '@/shared/lib/appRoutes';

interface IMarkdownLinkProps extends ComponentPropsWithoutRef<'a'>, ExtraProps {}

function MarkdownLink({ href, target, rel, children, ...rest }: IMarkdownLinkProps) {
  const routes = useAppRoutes();
  const { internalTo, isExternalHttp } = resolveLink(href, routes);

  const anchorProps = { ...rest };
  delete anchorProps.node;

  if (internalTo && target !== '_blank') {
    return (
      <Link to={internalTo} target={target} rel={rel} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const resolvedTarget = target ?? (isExternalHttp ? '_blank' : undefined);
  const resolvedRel = rel ?? (resolvedTarget === '_blank' ? 'noopener noreferrer' : undefined);

  return (
    <a href={href} target={resolvedTarget} rel={resolvedRel} {...anchorProps}>
      {children}
    </a>
  );
}

export default MarkdownLink;
