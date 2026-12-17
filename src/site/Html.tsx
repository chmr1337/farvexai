import React from 'react';

type Props = {
  html: string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  hidden?: boolean;
} & Record<`data-${string}` | `aria-${string}`, string | boolean | undefined>;

/**
 * Renders a kit UI fragment (assets/ui/<name>/fragment.html, rewritten to Farvex's own names) inside its
 * placement wrapper. The fragments are static mock-ups that the kit's ui.js animates; React renders them
 * once and never touches them again.
 */
export function Html({ html, as = 'div', className, style, id, hidden, ...rest }: Props) {
  const Tag = as as React.ElementType;
  return <Tag className={className} style={style} id={id} hidden={hidden} {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** CSS custom properties in a style prop: v({ '--ax': '56px' }) */
export function v(vars: Record<string, string | number>): React.CSSProperties {
  return vars as React.CSSProperties;
}
