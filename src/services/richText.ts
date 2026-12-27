import sanitize from 'sanitize-html'

const color = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d., %]+\)$/i, /^[a-z]+$/i]

export function safeHtml(input: string) {
  return sanitize(input, {
    allowedTags: [
      'p', 'div', 'span', 'b', 'strong', 'em', 'i', 'u', 's', 'br', 'sub', 'sup',
      'blockquote', 'pre', 'code', 'ol', 'ul', 'li', 'a', 'img', 'iframe',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
    ],
    allowedAttributes: {
      '*': ['class', 'style', 'dir'],
      a: ['href', 'target', 'rel'], li: ['data-list'],
      img: ['src', 'alt', 'width', 'height'],
      iframe: ['src', 'allowfullscreen', 'width', 'height', 'frameborder', 'class'],
    },
    allowedClasses: { '*': [/^ql-(?:align-|indent-|size-|direction-|font-)[a-z0-9-]+$/, 'ql-video', 'ql-syntax', 'ql-code-block', 'ql-code-block-container'] },
    allowedStyles: { '*': {
      color, 'background-color': color, 'text-align': [/^(?:left|right|center|justify)$/],
      width: [/^\d+(?:px|%)$/], height: [/^\d+(?:px|%)$/],
    } },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http', 'data'], iframe: ['https'] },
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    allowProtocolRelative: false,
    transformTags: { a: sanitize.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }) },
    exclusiveFilter: ({ tag, attribs }) => {
      if (tag === 'iframe') return !attribs.src
      if (tag !== 'img') return false
      return !/^(?:https?:\/\/|\/(?![\\/])|data:image\/(?:png|jpeg|gif|webp);base64,)/i.test(attribs.src || '')
    },
  })
}

export function cleanContents(value: unknown) {
  if (typeof value !== 'string' || Buffer.byteLength(value) > 65535) return null
  const clean = safeHtml(value)
  if (!/(?:<img |<iframe )/.test(clean) && !clean.replace(/<[^>]+>|&nbsp;|\u00a0/g, '').trim()) return null
  return Buffer.byteLength(clean) <= 65535 ? clean : null
}

export function validTitle(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= 100
}
