<template>
  <div class="app">
    <RegisterForm />
  </div>
</template>

<script setup>
import RegisterForm from './components/RegisterForm.vue';
</script>

<style>
* {
  box-sizing: border-box;
}
html, body, #app {
  margin: 0;
  padding: 0;
  min-height: 100vh;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #000;
  color: #fff;
}
.app {
  min-height: 100vh;
}
</style>
