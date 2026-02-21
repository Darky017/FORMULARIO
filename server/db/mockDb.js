/**
 * Mock de base de datos en memoria para simular verificación de emails únicos.
 * En producción se reemplazaría por una BD real.
 */
const registeredEmails = new Set();

export function emailExists(email) {
  return registeredEmails.has(email?.toLowerCase?.() ?? '');
}

export function registerUser({ username, email, password }) {
  const normalizedEmail = email?.toLowerCase?.() ?? '';
  if (registeredEmails.has(normalizedEmail)) return false;
  registeredEmails.add(normalizedEmail);
  return true;
}

export function getRegisteredEmails() {
  return [...registeredEmails];
}
