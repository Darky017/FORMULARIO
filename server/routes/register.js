import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { emailExists, registerUser } from '../db/mockDb.js';
import { generateChallenge, validateAndConsume } from '../captcha/simpleCaptcha.js';

const router = Router();

// GET /api/captcha — genera un desafío lógico (secreto compartido)
router.get('/captcha', (req, res) => {
  const { captchaId, question } = generateChallenge();
  res.json({ captchaId, question });
});

// Regex: al menos una mayúscula y un número (re-validación backend)
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

const validations = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es obligatorio')
    .isLength({ min: 1, max: 100 })
    .withMessage('Nombre de usuario inválido'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('El email es obligatorio')
    .isEmail()
    .withMessage('Formato de email inválido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(PASSWORD_REGEX)
    .withMessage('La contraseña debe contener al menos una mayúscula y un número'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('La confirmación de contraseña es obligatoria'),
  body('captchaId').notEmpty().withMessage('Falta el captcha. Recarga la pregunta.'),
  body('captchaAnswer').notEmpty().withMessage('Responde la pregunta de verificación.'),
];

router.post(
  '/register',
  validations,
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { username, email, password, confirmPassword, captchaId, captchaAnswer } = req.body;

    // Verificación humana: validar captcha y consumirlo (un solo uso)
    const captchaResult = validateAndConsume(captchaId, captchaAnswer);
    if (!captchaResult.valid) {
      return res.status(400).json({
        success: false,
        message: captchaResult.reason || 'Verificación humana incorrecta',
        errors: [{ field: 'captcha', message: captchaResult.reason }],
      });
    }

    // Coherencia: password y confirmPassword deben ser idénticos
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Las contraseñas no coinciden',
        errors: [{ field: 'confirmPassword', message: 'La confirmación debe coincidir con la contraseña' }],
      });
    }

    // Datos únicos: verificar si el email ya existe
    if (emailExists(email)) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        errors: [{ field: 'email', message: 'Este email ya está en uso' }],
      });
    }

    const ok = registerUser({ username, email, password });
    if (!ok) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        errors: [{ field: 'email', message: 'Este email ya está en uso' }],
      });
    }

    res.status(201).json({
      success: true,
      message: 'Has sido registrado correctamente',
      data: { username, email: req.body.email },
    });
  }
);

export default router;
