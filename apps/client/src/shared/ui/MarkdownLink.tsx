import type { ComponentPropsWithoutRef, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAppRoutes } from '@/shared/config/appRoutesContext';
import { isHttpHref, resolveInternalRoute } from '@/shared/lib/route';

export interface IMarkdownLinkProps extends ComponentPropsWithoutRef<'a'> {
  onInternalNavigate?: () => void;
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function MarkdownLink({
  href,
  target,
  rel,
  children,
  onClick,
  onInternalNavigate,
  ...rest
}: Readonly<IMarkdownLinkProps>) {
  const { routes, baseUrl } = useAppRoutes();
  const internalTo = resolveInternalRoute(href, routes, baseUrl);

  const anchorProps = { ...rest };
  delete (anchorProps as Record<string, unknown>).node;

  if (internalTo && target !== '_blank') {
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented && isPlainLeftClick(event)) {
        onInternalNavigate?.();
      }
    };

    return (
      <Link to={internalTo} target={target} rel={rel} onClick={handleClick} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const shouldOpenNewTab = isHttpHref(href);
  const resolvedTarget = target ?? (shouldOpenNewTab ? '_blank' : undefined);
  const resolvedRel = rel ?? (resolvedTarget === '_blank' ? 'noopener noreferrer' : undefined);

  return (
    <a href={href} target={resolvedTarget} rel={resolvedRel} onClick={onClick} {...anchorProps}>
      {children}
    </a>
  );
}

export default MarkdownLink;
