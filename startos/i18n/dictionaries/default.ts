export const DEFAULT_LANG = 'en_US'

const dict = {
  'Web Interface': 0,
  'The web interface is ready': 1,
  'The web interface is not ready': 2,
  'Set Access Password': 3,
  'Generate a password for the browser prompt before Dory sign-in.': 4,
  'This replaces the current access password for everyone.': 5,
  'Web access': 6,
  'Save these credentials for the browser prompt. Create your Dory account separately.': 7,
  Username: 8,
  Password: 9,
  'Set Primary URL': 10,
  'Choose the address Dory uses for sign-in and links. Dory restarts when the address changes.': 11,
  URL: 12,
  'Browse databases and run SQL': 13,
  'Set an access password before opening Dory.': 14,
  'Choose an available address for Dory sign-in.': 15,
  'Configure Email': 16,
  'Let Dory send password reset links and team invitations by email.': 17,
  'Missing Dory keys. Restore a complete backup.': 18,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
