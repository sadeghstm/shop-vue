<template>
  <main class="wrap">
    <button class="backBtn" @click="router.back()">← Back</button>

    <div v-if="error" class="alert">{{ error }}</div>

    <div v-else-if="loading" class="card center">
      <div class="spinner"></div>
      Loading order...
    </div>

    <div v-else-if="order" class="card">
      <h1 class="title">Order #{{ order.id }}</h1>

      <div class="divider"></div>

      <div class="row">
        <span>Status</span>
        <span>{{ order.status ?? "Pending" }}</span>
      </div>

      <div class="row">
        <span>Total</span>
        <span>{{ order.totalAmount ?? "—" }}</span>
      </div>

      <div class="row">
        <span>Created</span>
        <span>{{ formatDateTime(order.createdAt) }}</span>
      </div>

      <details class="raw">
        <summary>Raw data</summary>
        <pre>{{ order }}</pre>
      </details>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const order = ref(null)
const loading = ref(false)
const error = ref("")

async function loadOrder() {
  loading.value = true
  error.value = ""

  try {
    const res = await fetch(
      `${API_BASE_URL}/order/${route.params.id}`,
      { credentials: "include" }
    )

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || "Failed to fetch order")

    order.value = data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function formatDateTime(date) {
  if (!date) return "—"
  return new Date(date).toLocaleString()
}

onMounted(loadOrder)
</script>

<style scoped>
.wrap { min-height:100vh; padding:28px 16px; background:#0b1020; color:#e9edf7; }
.card {
  max-width:800px;
  margin:0 auto;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.12);
  border-radius:16px;
  padding:20px;
}

.title { margin:0 0 12px; }

.row {
  display:flex;
  justify-content:space-between;
  padding:10px 0;
  border-bottom:1px solid rgba(255,255,255,0.1);
}

.row:last-child { border-bottom:none; }

.backBtn {
  margin-bottom:14px;
  background:transparent;
  border:none;
  color:#6366f1;
  cursor:pointer;
  font-size:14px;
}

.alert {
  max-width:800px;
  margin:0 auto 14px;
  padding:12px;
  border-radius:12px;
  background:rgba(239,68,68,0.2);
  border:1px solid rgba(239,68,68,0.4);
}

.center { text-align:center; }

.spinner {
  width:28px;height:28px;
  border:3px solid rgba(255,255,255,0.2);
  border-top:3px solid #6366f1;
  border-radius:50%;
  margin:0 auto 10px;
  animation:spin 0.7s linear infinite;
}
@keyframes spin { to { transform:rotate(360deg);} }

.raw { margin-top:14px; }
pre { background:#050814; padding:12px; border-radius:12px; overflow:auto; font-size:12px; }
</style>
