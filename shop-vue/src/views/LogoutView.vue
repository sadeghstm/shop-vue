<template>
  <main class="wrap">
    <div class="card">
      <div v-if="!done && !loading" class="content">
        <h1 class="title">Log out</h1>
        <p class="desc">
          Are you sure you want to log out of your account?
        </p>

        <div class="actions">
          <button class="btn btnGhost" @click="cancel">
            Cancel
          </button>
          <button class="btn btnDanger" @click="handleLogout">
            Yes, log me out
          </button>
        </div>
      </div>

      <div v-else-if="loading" class="content center">
        <div class="spinner"></div>
        <p>Logging you out...</p>
      </div>

      <div v-else-if="done" class="content center">
        <h2>Logged out successfully</h2>
        <p class="desc">Redirecting to login page...</p>
      </div>

      <div v-if="error" class="alert">
        {{ error }}
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"
const LOGOUT_ROUTE = "/auth/logout" // اگر مسیر فرق داشت اینو تغییر بده

const loading = ref(false)
const done = ref(false)
const error = ref("")

async function handleLogout() {
  loading.value = true
  error.value = ""

  try {
    const res = await fetch(`${API_BASE_URL}${LOGOUT_ROUTE}`, {
      method: "POST", // اگر GET هست تغییر بده
      credentials: "include",
      headers: { "Content-Type": "application/json" }
    })

    const data = await res.json().catch(() => null)

    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || "Logout failed"
      throw new Error(msg)
    }

    done.value = true

    setTimeout(() => {
      router.push("/login")
    }, 1500)

  } catch (e) {
    error.value = e?.message || "Unknown error"
  } finally {
    loading.value = false
  }
}

function cancel() {
  router.back()
}
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #0b1020;
  color: #e9edf7;
  font-family: ui-sans-serif, system-ui;
}

.card {
  width: 100%;
  max-width: 420px;
  padding: 28px;
  border-radius: 18px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  backdrop-filter: blur(10px);
}

.content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.center {
  align-items: center;
  text-align: center;
}

.title {
  margin: 0;
  font-size: 26px;
}

.desc {
  color: rgba(233,237,247,0.7);
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 14px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: white;
  transition: 0.15s ease;
}

.btn:hover {
  background: rgba(255,255,255,0.14);
}

.btnGhost {
  background: transparent;
}

.btnDanger {
  background: rgba(239,68,68,0.25);
  border-color: rgba(239,68,68,0.4);
}

.btnDanger:hover {
  background: rgba(239,68,68,0.35);
}

.alert {
  margin-top: 16px;
  padding: 10px;
  border-radius: 12px;
  background: rgba(239,68,68,0.15);
  border: 1px solid rgba(239,68,68,0.4);
  font-size: 13px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(255,255,255,0.2);
  border-top: 3px solid #6366f1;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
