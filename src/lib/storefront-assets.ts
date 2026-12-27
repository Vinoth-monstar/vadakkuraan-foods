// MonstarX imports application text only. The standalone repo also contains
// fonts.css, the font packages and all of the original binary media.
const [fontSheet] = Object.values(
  import.meta.glob<string>('/standalone/fonts.css', { eager: true, query: '?url', import: 'default' }),
)
const cdn = 'https://cdn.jsdelivr.net'
const mediaRoot = fontSheet
  ? ''
  : cdn + '/gh/Vinoth-monstar/vadakkuraan-foods@f1781b82d1edf8faf73c497d232e694075493631/public'

export const mediaUrl = (path: string) => mediaRoot + path

export const fontSheets = fontSheet
  ? [fontSheet]
  : [
      cdn + '/npm/@fontsource-variable/dm-sans@5.3.1/wght.css',
      cdn + '/npm/@fontsource/cormorant-garamond@5.3.1/latin-500.css',
      cdn + '/npm/@fontsource/cormorant-garamond@5.3.1/latin-500-italic.css',
    ]
