// MonstarX imports application text only. The standalone repo also contains
// fonts.css, the font packages and all of the original binary media.
const [fontSheet] = Object.values(
  import.meta.glob<string>('/standalone/fonts.css', { eager: true, query: '?url', import: 'default' }),
)
const cdn = 'https://cdn.jsdelivr.net'
const mediaRoot = fontSheet
  ? ''
  : cdn + '/gh/Vinoth-monstar/vadakkuraan-foods@ed1cc98400af8f516c0134afd97faeb72bda73ac/public'

export const mediaUrl = (path: string) => mediaRoot + path

export const fontSheets = fontSheet
  ? [fontSheet]
  : [
      cdn + '/npm/@fontsource-variable/dm-sans@5.3.1/wght.css',
      cdn + '/npm/@fontsource/cormorant-garamond@5.3.1/latin-500.css',
      cdn + '/npm/@fontsource/cormorant-garamond@5.3.1/latin-500-italic.css',
    ]
