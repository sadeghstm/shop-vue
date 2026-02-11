<script setup>
import { ref } from "vue"

const username = ref("")
const password = ref("")
const loading = ref(false)
const error = ref("")
const success = ref("")

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api/auth"

async function login() {
  error.value = ""
  success.value = ""
  loading.value = true

  try {
    const res = await fetch(`${API_BASE_URL}/loginWithUserPass`, {
      method: "POST",
      credentials: "include", // مهم برای ارسال کوکی
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })

    const data = await res.json()

    if (!res.ok) {
      error.value = data.message || "Login failed"
      return
    }

    success.value = data.message || "Login successful"
    // بعد از لاگین میتونی localStorage یا state global بگذاری
    // localStorage.setItem("token", data.token) یا مشابهش
  } catch (e) {
    error.value = e.message || "Network error"
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <h2>User Login</h2>

    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="success" class="success">{{ success }}</div>

    <form @submit.prevent="login">
      <div class="field">
        <label>Username</label>
        <input v-model="username" type="text" placeholder="Enter username" required />
      </div>

      <div class="field">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="Enter password" required />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? "Logging in..." : "Login" }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #ccc;
  border-radius: 8px;
}
.field {
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: bold;
}
input {
  width: 100%;
  padding: 0.5rem;
  font-size: 1rem;
}
button {
  padding: 0.5rem 1rem;
  font-size: 1rem;
  cursor: pointer;
}
.error {
  color: red;
  margin-bottom: 1rem;
}
.success {
  color: green;
  margin-bottom: 1rem;
}
</style>
