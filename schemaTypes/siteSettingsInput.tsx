import type {ObjectInputProps} from 'sanity'
import {useDocumentPane} from 'sanity/structure'

export function SiteSettingsInput(props: ObjectInputProps) {
  const {activeViewId} = useDocumentPane()
  if (activeViewId !== 'landingPageImage' && activeViewId !== 'collectionHeroImages') {
    return props.renderDefault(props)
  }

  const fields = activeViewId === 'landingPageImage'
    ? ['landingPageImage', 'landingPageTitle', 'landingPageTitleAccent', 'landingPageSubtitle']
    : ['collectionHeroImages']

  return props.renderDefault({
    ...props,
    members: props.members.filter((member) => member.kind === 'field' && fields.includes(member.name)),
  })
}
