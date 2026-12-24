// Shared client-side email validation. The backend performs the same checks
// plus an MX/DNS deliverability lookup before accepting an address.

// Well-known disposable / temporary inbox providers.
const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com', '10minutemail.net', '10minutemail.org',
  'anonbox.net', 'anonaddy.com', 'burnermail.io', 'cool.fr.nf',
  'crazymailing.com', 'discard.email', 'discardmail.com', 'dispostable.com',
  'e4ward.com', 'emailondeck.com', 'fakeinbox.com', 'filzmail.com',
  'getairmail.com', 'getnada.com', 'gishpuppy.com', 'grr.la',
  'guerrillamail.com', 'guerrillamail.de', 'guerrillamail.net',
  'guerrillamail.org', 'guerrillamailblock.com', 'harakirimail.com',
  'inboxkitten.com', 'jetable.com', 'jetable.org', 'mailexpire.com',
  'mailforspam.com', 'mailcatch.com', 'maildrop.cc', 'mailinator.com',
  'mailinator.net', 'mailinator2.com', 'mailinater.com', 'mailmetrash.com',
  'mailnesia.com', 'mailnull.com', 'mailpoof.com', 'mailsac.com', 'mail.tm',
  'mail.gw', 'mail7.io', 'mintemail.com', 'moakt.com', 'mohmal.com',
  'mytemp.email', 'mytempemail.com', 'nada.email', 'sharklasers.com',
  'sms4email.com', 'sogetthis.com', 'spam4.me', 'spamdecoy.net',
  'spamfree24.org', 'spamgourmet.com', 'suremail.info', 'tempail.com',
  'tempinbox.com', 'temp-mail.io', 'temp-mail.org', 'temporary-mail.net',
  'tempmail.com', 'tempmail.net', 'tempmail.org', 'throwawaymail.com',
  'trash-mail.com', 'trashmail.com', 'trashmail.de', 'trashmail.net',
  'trashmail.org', 'yopmail.com', 'yopmail.fr', 'yopmail.net', '33mail.com',
])

// Reserved domains that can never receive real mail.
const RESERVED_DOMAINS = new Set([
  'example.com', 'example.net', 'example.org', 'example.edu',
  'test.com', 'test.net', 'test.org', 'localhost.com',
])

const BLOCKED_SUFFIXES = [
  '.test', '.example', '.invalid', '.localhost', '.local',
]

const LOCAL_PART_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i

/** Returns `{ email, error }`. `error` is empty when the address is acceptable. */
export function validateEmail(value) {
  const email = String(value || '').trim().toLowerCase()
  if (!email) return { email, error: 'Email address is required.' }
  if (email.length > 254) return { email, error: 'Please enter a valid email address.' }

  const at = email.lastIndexOf('@')
  if (at <= 0 || at === email.length - 1 || email.indexOf('@') !== at) {
    return { email, error: 'Please enter a valid email address.' }
  }

  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  if (
    local.length > 64 ||
    !LOCAL_PART_RE.test(local) ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..')
  ) {
    return { email, error: 'Please enter a valid email address.' }
  }

  const labels = domain.split('.')
  if (
    labels.length < 2 ||
    labels.some((label) => !label || !DOMAIN_LABEL_RE.test(label)) ||
    !/^[a-z]{2,}$/.test(labels[labels.length - 1])
  ) {
    return { email, error: 'Please enter a valid email address.' }
  }

  if (RESERVED_DOMAINS.has(domain) || BLOCKED_SUFFIXES.some((suffix) => domain.endsWith(suffix))) {
    return { email, error: 'Please use a real, personal or business email address.' }
  }

  for (const blocked of DISPOSABLE_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) {
      return {
        email,
        error: 'Disposable or temporary email addresses are not allowed. Please use a real email address.',
      }
    }
  }

  return { email, error: '' }
}

export function isValidEmail(value) {
  return !validateEmail(value).error
}
