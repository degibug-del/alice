export type Group = { label: string; color?: string; links: [string, string][] }

// Consolidated 3-path structure
export const MENU: Group[] = [
  { label: '📚 learn', color: '#3a6fe0', links: [
    ['phronesis design · course', '/courses/m01-the-ground-state-of-mind'],
    ['the framework · foundation', '/framework'],
    ['ground state of mind · module 1', '/courses/m01-the-ground-state-of-mind'],
    ['cognitive science · module 2', '/courses'],
    ['design applications · module 3', '/courses'],
  ]},
  { label: '✏️ studio', color: '#22c55e', links: [
    ['ai design', '/studio'],
    ['presence · alice', '/field/ai'],
    ['framework · analyzer', '/consult'],
    ['connection · bae', '/bae'],
    ['integration · storage', '/storage'],
  ]},
  { label: '👤 consulting', color: '#ea8c55', links: [
    ['work with diego', '/work-with-diego'],
    ['hire · design & consulting', '/hire'],
    ['contact', 'mailto:degibug@gmail.com'],
  ]},
  { label: 'resources', color: '#6b7280', links: [
    ['pricing', '/pricing'],
    ['about', '/about'],
    ['papers', '/papers'],
    ['team', '/team'],
  ]},
]
