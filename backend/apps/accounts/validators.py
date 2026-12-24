import re
from functools import lru_cache

import requests
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email

# Well-known disposable / temporary inbox providers.
DISPOSABLE_DOMAINS = frozenset({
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
})

RESERVED_DOMAINS = frozenset({
    'example.com', 'example.net', 'example.org', 'example.edu',
    'test.com', 'test.net', 'test.org', 'localhost.com',
})

BLOCKED_SUFFIXES = ('.test', '.example', '.invalid', '.localhost', '.local')

LOCAL_PART_RE = re.compile(r"^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$", re.IGNORECASE)
DOMAIN_LABEL_RE = re.compile(r'^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$', re.IGNORECASE)
TLD_RE = re.compile(r'^[a-z]{2,}$', re.IGNORECASE)


class FakeEmailError(ValueError):
    """Raised when an email address is invalid, disposable, or undeliverable."""


def normalize_email(value):
    return str(value or '').strip().lower()


@lru_cache(maxsize=512)
def _domain_accepts_mail(domain):
    """Best-effort DNS check (MX, falling back to A) using Cloudflare DoH.

    Returns True when mail is plausible, False when the domain is NXDOMAIN or
    has no MX/A records, and True on network failures (fail open).
    """
    if domain in {'localhost', 'local'}:
        return False

    def query(record_type):
        response = requests.get(
            'https://cloudflare-dns.com/dns-query',
            params={'name': domain, 'type': record_type},
            headers={'Accept': 'application/dns-json'},
            timeout=2.5,
        )
        response.raise_for_status()
        return response.json()

    try:
        mx = query('MX')
        if mx.get('Status') == 3:  # NXDOMAIN
            return False
        if mx.get('Status') == 0:
            answers = [a for a in mx.get('Answer', []) if a.get('type') == 15]
            if answers:
                # Null MX (e.g. "0 .") explicitly means the domain accepts no mail.
                exchanges = [str(a.get('data', '')).strip().split()[-1] for a in answers]
                return any(exchange and exchange.rstrip('.') for exchange in exchanges)
        a = query('A')
        if a.get('Status') == 3:
            return False
        if a.get('Status') == 0:
            return any(x.get('type') == 1 for x in a.get('Answer', []))
        return True
    except Exception:
        # Never lock users out because DNS-over-HTTPS is unreachable.
        return True


def validate_real_email(value, *, check_delivery=True):
    """Validate and normalize an email address, raising FakeEmailError."""
    email = normalize_email(value)
    if not email:
        raise FakeEmailError('Email address is required.')
    if len(email) > 254:
        raise FakeEmailError('Please enter a valid email address.')

    if email.count('@') != 1:
        raise FakeEmailError('Please enter a valid email address.')
    local, domain = email.rsplit('@', 1)
    if (
        not local or len(local) > 64
        or not LOCAL_PART_RE.match(local)
        or local.startswith('.') or local.endswith('.') or '..' in local
    ):
        raise FakeEmailError('Please enter a valid email address.')

    labels = domain.split('.')
    if (
        len(labels) < 2
        or any(not label or len(label) > 63 or not DOMAIN_LABEL_RE.match(label) for label in labels)
        or not TLD_RE.match(labels[-1])
    ):
        raise FakeEmailError('Please enter a valid email address.')

    try:
        validate_email(email)
    except DjangoValidationError:
        raise FakeEmailError('Please enter a valid email address.')

    if domain in RESERVED_DOMAINS or any(domain.endswith(suffix) for suffix in BLOCKED_SUFFIXES):
        raise FakeEmailError('Please use a real, personal or business email address.')

    if any(domain == blocked or domain.endswith(f'.{blocked}') for blocked in DISPOSABLE_DOMAINS):
        raise FakeEmailError(
            'Disposable or temporary email addresses are not allowed. Please use a real email address.'
        )

    if check_delivery and not _domain_accepts_mail(domain):
        raise FakeEmailError('This email domain cannot receive mail. Please check your email address.')

    return email


def email_problem(value):
    """Return an error message if the email is unusable, else an empty string."""
    try:
        validate_real_email(value, check_delivery=True)
    except FakeEmailError as exc:
        return str(exc)
    return ''
