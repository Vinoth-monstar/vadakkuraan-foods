import reference from './business-reference.json'
import selection from '../business-selection.json'

export const registeredCompany = {
  name: 'Vadakkuraan Foods (OPC) Private Limited',
  cin: 'U56290TN2026OPC192768',
  officeAddress: 'No. 274A, SF No. 295/20, South Street, Vadakkur, Orattanad, Thanjavur 614902, Tamil Nadu, India',
  udyamStatement: 'Udyam-registered micro enterprise · UDYAM-TN-22-0118956',
}

// The original reference and complete evidence remain untouched. All factual
// contacts, media, dates and source links are projected from the selected input.
export type BusinessPhoto = (typeof reference.photos)[number]
export type BusinessVideo = (typeof reference.videos)[number]
export type BusinessContent = (typeof reference.content)[number]

const selectedPhotos = reference.photos.filter((photo) => selection.photoIds.includes(photo.id))
const selectedVideos = reference.videos.filter((video) => selection.videoIds.includes(video.id))
const sourceById = new Map(reference.sources.map((source) => [source.id, source]))
const phone = reference.phone.value || reference.introduction.match(/Order:\s*([\d\s+()-]+)/i)?.[1].trim() || ''
const brandRoot = reference.name.value.replace(/foods$/i, '')

export const business = {
  name: reference.name.value,
  brand: brandRoot.charAt(0).toUpperCase() + brandRoot.slice(1),
  action: reference.action.value,
  actionLabel: reference.actionLabel,
  phone,
  phoneLabel: phone.replace(/^(\d{5})(\d{5})$/, '$1 $2'),
  phoneHref: `tel:${phone.replace(/[^\d+]/g, '')}`,
  introduction: reference.introduction,
  photos: selectedPhotos,
  hero: selectedPhotos.find((photo) => photo.role === 'photo'),
  content: reference.content,
  videos: selectedVideos.map((video) => ({
    ...video,
    src: 'src' in video ? video.src : undefined,
    poster: selectedPhotos.find((photo) => photo.id === video.posterPhotoId),
    source: sourceById.get(video.sourceId),
    content: reference.content.find((entry) => entry.sourceId === video.sourceId),
  })),
  items: reference.items.filter((item: { id: string }) => selection.itemIds.includes(item.id as never)),
}

export function sourceUrl(sourceId: string) {
  return sourceById.get(sourceId)?.url || business.action
}

export function dateLabel(iso: string) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))
}

export const semiyaStory = reference.content.find((entry) => entry.text.includes('8 வகையான'))
export const semiyaVarieties = (semiyaStory?.text.split('\n') || [])
  .map((line) => line.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\s]+/gu, '').trim())
  .filter((line) => /^[\p{Script=Tamil}\s]+$/u.test(line) && line.endsWith('சேமியா'))
