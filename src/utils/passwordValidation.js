function extractTokens(rawValue, minTokenLen = 2) {
  const cleaned = String(rawValue || '').trim().toLowerCase();
  if (!cleaned) return [];
  const compact = cleaned.replace(/[\s]+/g, '');
  const tokens = new Set();
  if (compact.length >= minTokenLen) {
    tokens.add(compact);
  }
  const parts = cleaned.split(/[\s._\-+']+/).filter((p) => p.length >= Math.max(3, minTokenLen));
  for (const part of parts) {
    tokens.add(part);
  }
  return [...tokens];
}

export function validateUserPassword({
  password = '',
  username = '',
  firstName = '',
  lastName = '',
  displayName = '',
}) {
  const pw = String(password || '');
  if (!pw) {
    return {
      valid: false,
      error: 'Enter a password.',
      strength: '',
      strengthTone: 'none',
    };
  }

  const lowerPw = pw.toLowerCase();
  const alias = String(username || '').split('@')[0].trim();

  // Derive fallback first/last names from displayName when explicit fields aren't supplied (e.g. Reset Password drawer)
  const nameWords = String(displayName || '').trim().split(/\s+/).filter(Boolean);
  const effectiveFirst = String(firstName || '').trim() || nameWords[0] || '';
  const effectiveLast =
    String(lastName || '').trim() || (nameWords.length > 1 ? nameWords[nameWords.length - 1] : '');

  const hasUpper = /[A-Z]/.test(pw);
  const hasLower = /[a-z]/.test(pw);
  const hasNumber = /[0-9]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const categoryCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;

  // 1. Check username containment
  const usernameTokens = extractTokens(alias, 2);
  if (usernameTokens.some((token) => lowerPw.includes(token))) {
    return {
      valid: false,
      error: "Password cannot contain user's username",
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  // 2. Check first name containment
  const firstNameTokens = extractTokens(effectiveFirst, 2);
  if (firstNameTokens.some((token) => lowerPw.includes(token))) {
    return {
      valid: false,
      error: "Password cannot contain user's first name",
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  // 3. Check last name containment
  const lastNameTokens = extractTokens(effectiveLast, 2);
  if (lastNameTokens.some((token) => lowerPw.includes(token))) {
    return {
      valid: false,
      error: "Password cannot contain user's last name",
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  // 4. Check length and complexity
  if (pw.length < 8) {
    return {
      valid: false,
      error: 'Password must be between 8 and 256 characters.',
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  if (pw.length > 256) {
    return {
      valid: false,
      error: 'Password cannot exceed 256 characters.',
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  if (categoryCount < 3) {
    return {
      valid: false,
      error:
        'Password must use a combination of at least three of the following: uppercase letters, lowercase letters, numbers, and symbols.',
      strength: 'Weak',
      strengthTone: 'weak',
    };
  }

  const isStrong = pw.length >= 12 && categoryCount === 4;
  return {
    valid: true,
    error: '',
    strength: isStrong ? 'Strong' : 'Medium',
    strengthTone: isStrong ? 'strong' : 'medium',
  };
}

export function passwordContainsForbiddenIdentity({
  password = '',
  username = '',
  firstName = '',
  lastName = '',
  displayName = '',
}) {
  const res = validateUserPassword({ password, username, firstName, lastName, displayName });
  return res.error.startsWith("Password cannot contain user's ");
}
