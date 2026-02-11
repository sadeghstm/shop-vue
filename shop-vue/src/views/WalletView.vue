<template>
  <main class="wrap">
    <header class="pageHead">
      <div>
        <h1 class="title">Wallet</h1>
        <p class="sub">Manage your balance and transactions</p>
      </div>

      <div class="headActions">
        <button class="btn btnPrimary" @click="loadWallet" :disabled="loading">
          Refresh
        </button>
        <button class="btn btnGhost" @click="router.push('/checkout')">
          Go to checkout
        </button>
      </div>
    </header>

    <div v-if="error" class="alert alertError">
      {{ error }}
    </div>

    <section v-else-if="loading" class="card center">
      <div class="spinner"></div>
      Loading wallet...
    </section>

    <section v-else-if="wallet" class="grid">
      <!-- Balance Card -->
      <div class="card balanceCard">
        <div class="balanceLabel">Current Balance</div>
        <div class="balanceValue">
          {{ formatPrice(wallet.balance) }}
        </div>

        <div class="divider"></div>

        <div class="metaRow">
          <span>Wallet ID</span>
          <span class="mono">{{ wallet.id }}</span>
        </div>

        <div class="metaRow">
          <span>Created</span>
          <span>{{ formatDate(wallet.createdAt) }}</span>
        </div>

        <div class="divider"></div>

        <div class="actions">
          <button class="btn btnPrimary" disabled>
            Deposit (later)
          </button>
          <button class="btn btnGhost" @click="router.push('/orders')">
            View Orders
          </button>
        </div>
      </div>

      <!-- Info Card -->
      <div class="card infoCard">
        <h3 class="cardTitle">About your wallet</h3>

        <p class="infoText">
          Your wallet balance is used for purchases.
          When you checkout, the total amount will be deducted
          from your wallet automatically.
        </p>

        <p class="infoText">
          If your balance is insufficient, the purchase will fail.
        </p>
      </div>
    </section>

    <div v-else class="card center">
      Wallet not found.
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const wallet = ref(null)
const loading = ref(false)
const error = ref("")

async function loadWallet() {
  loading.value = true
  error.value = ""

  try {
    const res = await fetch(`${API_BASE_URL}/wallet`, {
      method: "GET",
      credentials: "include",
    })

    const data = await res.json().catch(() => null)

    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Request failed: ${res.status}`
      throw new Error(msg)
    }

    wallet.value = data
  } catch (e) {
    error.value = e?.message || "Could not load wallet."
    wallet.value = null
  } finally {
    loading.value = false
  }
}

function formatPrice(amount) {
  if (amount === null || amount === undefined) return "—"
  const n = Number(amount)
  if (Number.isNaN(n)) return String(amount)
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n)
}

function formatDate(date) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString()
}

onMounted(loadWallet)
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  padding: 28px 16px;
  background: #0b1020;
  color: #e9edf7;
  font-family: ui-sans-serif, system-ui;
}

.pageHead {
  max-width: 1100px;
  margin: 0 auto 18px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
  flex-wrap: wrap;
}

.title { margin: 0; font-size: 28px; }
.sub { margin: 6px 0 0; color: rgba(233,237,247,0.6); }

.headActions { display:flex; gap:10px; flex-wrap:wrap; }

.grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr;
}
@media (min-width: 960px) {
  .grid { grid-template-columns: 1fr 1fr; }
}

.card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  padding: 20px;
}

.balanceCard {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.balanceLabel {
  font-size: 14px;
  color: rgba(233,237,247,0.6);
}

.balanceValue {
  font-size: 32px;
  font-weight: 900;
}

.metaRow {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(233,237,247,0.75);
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.infoCard {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cardTitle {
  margin: 0;
  font-size: 16px;
}

.infoText {
  font-size: 14px;
  color: rgba(233,237,247,0.7);
  line-height: 1.6;
}

.divider {
  height: 1px;
  background: rgba(255,255,255,0.12);
  margin: 12px 0;
}

.btn {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: white;
  cursor: pointer;
  font-weight: 800;
}

.btn:hover {
  background: rgba(255,255,255,0.12);
}

.btnPrimary {
  background: rgba(99,102,241,0.25);
  border-color: rgba(99,102,241,0.45);
}

.btnGhost {
  background: transparent;
}

.alert {
  max-width: 1100px;
  margin: 0 auto 14px;
  padding: 12px;
  border-radius: 14px;
}

.alertError {
  background: rgba(239,68,68,0.2);
  border: 1px solid rgba(239,68,68,0.4);
}

.center {
  text-align: center;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(255,255,255,0.2);
  border-top: 3px solid #6366f1;
  border-radius: 50%;
  margin: 0 auto 10px;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
</style>
