# Ciber-Ciudadanos - Sistema de Registro

Proyecto Fullstack: registro de Ciber-Ciudadanos con validación en frontend (Vue 3 + HTML5) y backend (Node.js + Express).

## Estructura

```
Project/
├── server/          # Backend Node.js + Express
│   ├── captcha/
│   │   └── simpleCaptcha.js   # Desafío-respuesta (ej. "¿Cuánto es 5 + 3?")
│   ├── db/
│   │   └── mockDb.js          # Mock de BD (emails únicos)
│   ├── routes/
│   │   └── register.js        # GET /api/captcha, POST /api/register
│   └── index.js
├── client/          # Frontend Vue 3 (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   └── RegisterForm.vue
│   │   ├── App.vue
│   │   └── main.js
│   └── index.html
└── README.md
```

## Requisitos

- Node.js 18+ (recomendado 20+)
- npm o yarn

## Cómo ejecutar

### 1. Backend

```bash
cd server
npm install
npm run dev
```

El servidor queda en **http://localhost:3000**. Rutas: `GET /api/captcha` (obtener pregunta) y `POST /api/register` (registro).

### 2. Frontend

En otra terminal:

```bash
cd client
npm install
npm run dev
```

La app Vue se abre en **http://localhost:5173**. El proxy de Vite redirige `/api` al backend en el puerto 3000.

## Validaciones

### Frontend (Vue 3 + HTML5)

- **HTML5:** `required`, `type="email"`, `minlength="8"` en los campos correspondientes.
- **JavaScript (Regex):** la contraseña debe tener al menos una mayúscula y un número.
- **UX:** botón de envío deshabilitado si el formulario no es válido; mensajes de error en tiempo real por campo.

### Backend (Node.js + Express)

- **Formato:** re-validación con `express-validator` (username, email, password, confirmPassword, captchaId, captchaAnswer).
- **Verificación humana (captcha simple):** desafío-respuesta lógico (ej. "¿Cuánto es 5 + 3?"). El servidor genera la pregunta y guarda la respuesta correcta (secreto compartido); en el registro se valida y se consume (un solo uso).
- **Coherencia:** comprobación de que `password` y `confirmPassword` sean idénticos.
- **Datos únicos:** mock de BD que comprueba si el email ya está registrado (respuesta 409 si existe).

## Códigos HTTP utilizados

- **201** – Registro correcto.
- **400** – Errores de validación, contraseñas no coinciden o captcha incorrecto.
- **409** – Email ya registrado.
- **500** – Error interno del servidor.

## Probar con Postman

1. **Obtener un captcha:** `GET http://localhost:3000/api/captcha` → respuesta tipo `{ "captchaId": "uuid", "question": "¿Cuánto es 5 + 3?" }`. Calcula la respuesta (ej. 8).
2. **Registro:** `POST http://localhost:3000/api/register` con un JSON como:

```json
{
  "username": "ciber1",
  "email": "user@example.com",
  "password": "Pass1234",
  "confirmPassword": "Pass1234",
  "captchaId": "<el uuid del paso 1>",
  "captchaAnswer": "8"
}
```

El backend re-valida todo (incluido el captcha); si algo falla, responderá con 400 y los mensajes de error.
