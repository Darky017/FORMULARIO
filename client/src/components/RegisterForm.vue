<template>
  <div class="register-layout">
    <div class="register-visual">
      <div class="visual-overlay" />
      <div class="logo">
        <span class="logo-text">Ciber</span>
        <span class="logo-box">CC</span>
      </div>
      <p class="credit">Imagen generada con Adobe Firefly Image Model</p>
    </div>

    <div class="register-panel">
      <h1 class="title">Crea tu cuenta</h1>
      <div class="login-link-row">
        <button type="button" class="btn-back" aria-label="Volver">
          <span class="arrow">←</span>
        </button>
        <span class="login-text">¿Ya tienes una cuenta?</span>
        <button type="button" class="btn-login">Iniciar sesión</button>
      </div>

      <form @submit.prevent="onSubmit" class="form" novalidate>
        <div class="field">
          <input
            id="username"
            v-model.trim="form.username"
            type="text"
            name="username"
            required
            autocomplete="username"
            placeholder="Nombre de usuario"
            :class="{ valid: form.username && !errors.username }"
            :aria-invalid="!!errors.username"
            aria-describedby="username-error"
            @blur="validateField('username')"
            @input="validateField('username')"
          />
          <p v-if="errors.username" id="username-error" class="error" role="alert">
            {{ errors.username }}
          </p>
        </div>

        <div class="field">
          <input
            id="email"
            v-model.trim="form.email"
            type="email"
            name="email"
            required
            autocomplete="email"
            placeholder="Correo electrónico"
            :class="{ valid: form.email && !errors.email }"
            :aria-invalid="!!errors.email"
            aria-describedby="email-error"
            @blur="validateField('email')"
            @input="validateField('email')"
          />
          <p v-if="errors.email" id="email-error" class="error" role="alert">
            {{ errors.email }}
          </p>
        </div>

        <div class="field field-password">
          <input
            id="password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            name="password"
            required
            minlength="8"
            autocomplete="new-password"
            placeholder="Contraseña"
            :class="{ valid: form.password && !errors.password }"
            :aria-invalid="!!errors.password"
            aria-describedby="password-error"
            @blur="validateField('password')"
            @input="validateField('password'); validateField('confirmPassword')"
          />
          <button type="button" class="input-icon" aria-label="Mostrar contraseña" @click="showPassword = !showPassword">
            {{ showPassword ? '🙈' : '👁' }}
          </button>
          <button type="button" class="input-icon info" aria-label="Requisitos">ⓘ</button>
          <p v-if="errors.password" id="password-error" class="error" role="alert">{{ errors.password }}</p>
          <p class="hint">Mín. 8 caracteres, una mayúscula y un número.</p>
        </div>

        <div class="field field-password">
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            name="confirmPassword"
            required
            minlength="8"
            autocomplete="new-password"
            placeholder="Confirmar contraseña"
            :class="{ valid: form.confirmPassword && !errors.confirmPassword }"
            :aria-invalid="!!errors.confirmPassword"
            aria-describedby="confirmPassword-error"
            @blur="validateField('confirmPassword')"
            @input="validateField('confirmPassword')"
          />
          <button type="button" class="input-icon" aria-label="Mostrar contraseña" @click="showConfirmPassword = !showConfirmPassword">
            {{ showConfirmPassword ? '🙈' : '👁' }}
          </button>
          <p v-if="errors.confirmPassword" id="confirmPassword-error" class="error" role="alert">
            {{ errors.confirmPassword }}
          </p>
        </div>

        <div class="field captcha-field">
          <p class="captcha-question">{{ captchaQuestion || 'Cargando…' }}</p>
          <div class="captcha-row">
            <input
              id="captchaAnswer"
              v-model.trim="form.captchaAnswer"
              type="text"
              inputmode="numeric"
              name="captchaAnswer"
              required
              placeholder="Tu respuesta"
              :class="{ valid: form.captchaAnswer && !errors.captcha }"
              :aria-invalid="!!errors.captcha"
              aria-describedby="captcha-error"
              @blur="validateField('captcha')"
              @input="validateField('captcha')"
            />
            <button type="button" class="btn-refresh" @click="fetchCaptcha" :disabled="loadingCaptcha">
              {{ loadingCaptcha ? '…' : 'Otra pregunta' }}
            </button>
          </div>
          <p v-if="errors.captcha" id="captcha-error" class="error" role="alert">{{ errors.captcha }}</p>
        </div>

        <p v-if="submitError" class="error submit-error" role="alert">{{ submitError }}</p>
        <p v-if="submitSuccess" class="success" role="status">{{ submitSuccess }}</p>

        <button type="submit" class="btn-submit" :disabled="!isFormValid || loading">
          <span>{{ loading ? 'Registrando…' : 'Comenzar' }}</span>
          <span class="btn-arrow">→</span>
        </button>
      </form>

      <p class="footer-legal">
        Al registrarte, aceptas los <a href="#">Términos de Servicio</a>, la <a href="#">Política de Privacidad</a> y el <a href="#">Uso de Datos</a> de Ciber-Ciudadanos.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captchaId: '',
  captchaAnswer: '',
});

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captcha: '',
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const captchaQuestion = ref('');
const loadingCaptcha = ref(false);
const submitError = ref('');
const submitSuccess = ref('');
const loading = ref(false);

async function fetchCaptcha() {
  loadingCaptcha.value = true;
  errors.captcha = '';
  form.captchaId = '';
  form.captchaAnswer = '';
  try {
    const res = await fetch('/api/captcha');
    const data = await res.json();
    if (res.ok) {
      form.captchaId = data.captchaId;
      captchaQuestion.value = data.question;
    } else {
      captchaQuestion.value = 'Error al cargar. Pulsa "Otra pregunta".';
    }
  } catch {
    captchaQuestion.value = 'Error de conexión. Pulsa "Otra pregunta".';
  } finally {
    loadingCaptcha.value = false;
  }
}

onMounted(fetchCaptcha);

function validateUsername() {
  if (!form.username) return 'El nombre de usuario es obligatorio';
  if (form.username.length > 100) return 'Nombre de usuario demasiado largo';
  return '';
}

function validateEmail() {
  if (!form.email) return 'El email es obligatorio';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(form.email)) return 'Introduce un email válido';
  return '';
}

function validatePassword() {
  if (!form.password) return 'La contraseña es obligatoria';
  if (form.password.length < 8) return 'Mínimo 8 caracteres';
  if (!PASSWORD_REGEX.test(form.password)) return 'Debe tener al menos una mayúscula y un número';
  return '';
}

function validateConfirmPassword() {
  if (!form.confirmPassword) return 'Confirma la contraseña';
  if (form.confirmPassword !== form.password) return 'Las contraseñas no coinciden';
  if (!PASSWORD_REGEX.test(form.confirmPassword)) return 'Debe tener al menos una mayúscula y un número';
  return '';
}

function validateCaptcha() {
  if (!form.captchaId) return 'Carga la pregunta de verificación.';
  if (!form.captchaAnswer) return 'Responde la pregunta para continuar.';
  const n = parseInt(form.captchaAnswer, 10);
  if (Number.isNaN(n)) return 'Introduce un número.';
  return '';
}

function validateField(field) {
  switch (field) {
    case 'username': errors.username = validateUsername(); break;
    case 'email': errors.email = validateEmail(); break;
    case 'password': errors.password = validatePassword(); break;
    case 'confirmPassword': errors.confirmPassword = validateConfirmPassword(); break;
    case 'captcha': errors.captcha = validateCaptcha(); break;
  }
}

function validateAll() {
  errors.username = validateUsername();
  errors.email = validateEmail();
  errors.password = validatePassword();
  errors.confirmPassword = validateConfirmPassword();
  errors.captcha = validateCaptcha();
}

const isFormValid = computed(() =>
  form.username &&
  form.email &&
  form.password &&
  form.confirmPassword &&
  form.captchaId &&
  form.captchaAnswer &&
  !errors.username &&
  !errors.email &&
  !errors.password &&
  !errors.confirmPassword &&
  !errors.captcha &&
  form.password === form.confirmPassword &&
  PASSWORD_REGEX.test(form.password)
);

async function onSubmit() {
  submitError.value = '';
  submitSuccess.value = '';
  validateAll();
  if (!isFormValid.value) return;

  loading.value = true;
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: form.username,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
        captchaId: form.captchaId,
        captchaAnswer: form.captchaAnswer,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      if (data.errors?.length) {
        data.errors.forEach((e) => {
          if (e.field === 'captcha') errors.captcha = e.message;
          else if (errors.hasOwnProperty(e.field)) errors[e.field] = e.message;
        });
      }
      submitError.value = data.message || 'Error al registrar. Inténtalo de nuevo.';
      if (errors.captcha) await fetchCaptcha();
      return;
    }

    submitSuccess.value = data.message || '¡Registro completado!';
    form.username = '';
    form.email = '';
    form.password = '';
    form.confirmPassword = '';
    form.captchaAnswer = '';
    errors.username = '';
    errors.email = '';
    errors.password = '';
    errors.confirmPassword = '';
    errors.captcha = '';
    await fetchCaptcha();
  } catch {
    submitError.value = 'Error de conexión. Comprueba que el servidor esté en marcha.';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.register-layout {
  display: flex;
  min-height: 100vh;
  background: #000;
}

.register-visual {
  position: relative;
  width: 42%;
  min-height: 100vh;
  border-radius: 0 24px 24px 0;
  overflow: hidden;
  background: linear-gradient(135deg, #1a0a2a 0%, #2a1a4a 100%);
  background-image: url('/img/ciber.jpg');
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
  background-attachment: scroll;
}

.visual-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, transparent 40%, rgba(0,0,0,0.4) 100%);
  pointer-events: none;
}

.logo {
  position: absolute;
  top: 2rem;
  left: 2rem;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  z-index: 1;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: #fff;
}

.logo-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.45rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: #fff;
  border: 1.5px solid #fff;
  border-radius: 6px;
}

.credit {
  position: absolute;
  bottom: 1rem;
  left: 1.5rem;
  margin: 0;
  font-size: 0.7rem;
  color: rgba(255,255,255,0.6);
  z-index: 1;
}

.register-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 3rem 4rem;
  background: #141414;
  border-radius: 24px 0 0 24px;
  margin-left: -24px;
  z-index: 0;
}

.title {
  margin: 0 0 1.5rem;
  font-size: 1.75rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.25;
  max-width: 20ch;
}

.login-link-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.btn-back {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #333;
  border-radius: 50%;
  background: #1f1f1f;
  color: #ccc;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.btn-back:hover {
  background: #2a2a2a;
  color: #fff;
}

.login-text {
  font-size: 0.9rem;
  color: #888;
}

.btn-login {
  padding: 0.5rem 1rem;
  border: 1px solid #444;
  border-radius: 999px;
  background: #252525;
  color: #fff;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-login:hover {
  background: #333;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 380px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field input {
  width: 100%;
  padding: 0.85rem 1rem;
  padding-right: 4rem;
  border: 1px solid #333;
  border-radius: 12px;
  background: #1a1a1a;
  color: #fff;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.field:not(.field-password):not(.captcha-field) input {
  padding-right: 1rem;
}

.field input::placeholder {
  color: #666;
}

.field input:focus {
  outline: none;
  border-color: #4ade80;
  box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.25);
}

.field input.valid:not(:focus) {
  border-color: #2d5a3d;
}

.field input[aria-invalid="true"] {
  border-color: #dc2626;
}

.field-password {
  position: relative;
}

.field-password .input-icon {
  position: absolute;
  top: 50%;
  right: 0.75rem;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #888;
  font-size: 1rem;
  cursor: pointer;
  transition: color 0.2s;
}

.field-password .input-icon:hover {
  color: #fff;
}

.field-password .input-icon.info {
  right: 2.75rem;
}

.error {
  margin: 0;
  font-size: 0.8rem;
  color: #f87171;
}

.hint {
  margin: 0;
  font-size: 0.75rem;
  color: #666;
}

.submit-error { margin-top: 0.25rem; }

.success { font-size: 0.9rem; color: #4ade80; }

.captcha-field {
  padding: 0.75rem 0;
  border-top: 1px solid #252525;
}

.captcha-question {
  margin: 0 0 0.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #ccc;
}

.captcha-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.captcha-field input {
  max-width: 6rem;
  padding-right: 1rem;
}

.btn-refresh {
  padding: 0.5rem 0.75rem;
  border: 1px solid #333;
  border-radius: 8px;
  background: #1f1f1f;
  color: #aaa;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-refresh:hover:not(:disabled) {
  background: #2a2a2a;
  color: #fff;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-submit {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0.9rem 1.25rem;
  border: none;
  border-radius: 12px;
  background: #252525;
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
}

.btn-submit:hover:not(:disabled) {
  background: #333;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #1a1a1a;
  font-size: 1.1rem;
}

.footer-legal {
  margin: 2rem 0 0;
  font-size: 0.8rem;
  color: #666;
  max-width: 380px;
  line-height: 1.5;
}

.footer-legal a {
  color: #7dd3fc;
  text-decoration: underline;
}

.footer-legal a:hover {
  color: #bae6fd;
}

@media (max-width: 900px) {
  .register-layout {
    flex-direction: column;
  }
  .register-visual {
    width: 100%;
    min-height: 280px;
    border-radius: 0 0 24px 24px;
  }
  .register-panel {
    margin-left: 0;
    margin-top: -24px;
    border-radius: 24px 24px 0 0;
    padding: 2rem 1.5rem;
  }
  .title { font-size: 1.4rem; }
}
</style>
