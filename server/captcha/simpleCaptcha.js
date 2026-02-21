/**
 * Captcha simple tipo desafío-respuesta (ej. "¿Cuánto es 5 + 3?").
 * El servidor guarda el "secreto" (respuesta correcta) y la valida en el registro.
 */

const challenges = new Map();
const TTL_MS = 10 * 60 * 1000; // 10 minutos
const CLEAN_INTERVAL_MS = 60 * 1000;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateChallenge() {
  const a = randomInt(1, 15);
  const b = randomInt(1, 15);
  const answer = a + b;
  const id = crypto.randomUUID();
  challenges.set(id, { answer, createdAt: Date.now() });
  return {
    captchaId: id,
    question: `¿Cuánto es ${a} + ${b}?`,
  };
}

export function validateAndConsume(captchaId, userAnswer) {
  const stored = challenges.get(captchaId);
  if (!stored) return { valid: false, reason: 'Captcha expirado o ya usado. Obtén uno nuevo.' };
  const answerNum = parseInt(userAnswer, 10);
  if (Number.isNaN(answerNum)) return { valid: false, reason: 'Respuesta no válida.' };
  const valid = stored.answer === answerNum;
  challenges.delete(captchaId);
  return valid ? { valid: true } : { valid: false, reason: 'Respuesta incorrecta.' };
}

// Limpieza periódica de desafíos antiguos
setInterval(() => {
  const now = Date.now();
  for (const [id, data] of challenges.entries()) {
    if (now - data.createdAt > TTL_MS) challenges.delete(id);
  }
}, CLEAN_INTERVAL_MS);
