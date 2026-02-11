<template>
  <main class="wrap">
    <header class="pageHead">
      <div>
        <h1 class="title">My Orders</h1>
        <p class="sub">View your order history and details</p>
      </div>
      <button class="btn btnPrimary" @click="loadOrders" :disabled="loading">
        Refresh
      </button>
    </header>

    <div v-if="error" class="alert">{{ error }}</div>

    <div v-else-if="loading" class="card center">
      <div class="spinner"></div>
      Loading orders...
    </div>

    <div v-else-if="orders.length === 0" class="card center">
      No orders found.
    </div>

    <section v-else class="grid">
      <div
        v-for="order in orders"
        :key="order.id"
        class="card orderCard"
        @click="goDetails(order.id)"
      >
        <div class="orderTop">
          <div>
            <div class="orderId">Order #{{ order.id }}</div>
            <div class="date">{{ formatDate(order.createdAt) }}</div>
          </div>
          <div class="amount">
            {{ order.totalAmount ?? "—" }}
          </div>
        </div>

        <div class="divider"></div>

        <div class="meta">
          <span>Status: {{ order.status ?? "Pending" }}</span>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const orders = ref([])
const loading = ref(false)
const error = ref("")

async function loadOrders() {
  loading.value = true
  error.value = ""

  try {
    const res = await fetch(`${API_BASE_URL}/order`, {
      credentials: "include"
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || "Failed to fetch orders")

    orders.value = Array.isArray(data) ? data : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function goDetails(id) {
  router.push(`/orders/${id}`)
}

function formatDate(date) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString()
}

onMounted(loadOrders)
</script>

<style scoped>
.wrap { min-height: 100vh; padding: 28px 16px; background:#0b1020; color:#e9edf7; }
.pageHead { max-width:1100px; margin:0 auto 18px; display:flex; justify-content:space-between; }
.title { margin:0; font-size:28px; }
.sub { margin-top:6px; color:rgba(233,237,247,0.6); }

.grid { max-width:1100px; margin:0 auto; display:grid; gap:14px; }

.card {
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.12);
  border-radius:16px;
  padding:16px;
  cursor:pointer;
  transition:0.15s ease;
}
.card:hover { background:rgba(255,255,255,0.1); }

.orderTop { display:flex; justify-content:space-between; align-items:center; }
.orderId { font-weight:700; }
.date { font-size:13px; color:rgba(233,237,247,0.6); }
.amount { font-weight:700; }

.meta { font-size:13px; color:rgba(233,237,247,0.7); }

.btn {
  padding:8px 12px;
  border-radius:12px;
  border:1px solid rgba(255,255,255,0.15);
  background:rgba(99,102,241,0.25);
  color:white;
  cursor:pointer;
}

.alert {
  max-width:1100px;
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
</style>
