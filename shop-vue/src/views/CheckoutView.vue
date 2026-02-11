<template>
  <main class="wrap">
    <header class="pageHead">
      <div>
        <h1 class="title">Checkout</h1>
        <p class="sub">Confirm your purchase and pay from your wallet</p>
      </div>
      <button class="btn btnGhost" @click="router.push('/cart')">Back to cart</button>
    </header>

    <div v-if="error" class="alert alertError">
      <div class="alertTitle">Checkout failed</div>
      <div class="alertBody">{{ error }}</div>
    </div>

    <section v-if="loading" class="card center">
      <div class="spinner"></div>
      Loading checkout info...
    </section>

    <section v-else class="grid">
      <!-- Cart preview -->
      <div class="card">
        <div class="cardHead">
          <h3 class="cardTitle">Your items</h3>
          <p class="cardSub">{{ items.length }} item(s)</p>
        </div>

        <div v-if="items.length === 0" class="empty">
          Your cart is empty.
          <button class="btn btnPrimary" @click="router.push('/products')" style="margin-top:12px;">
            Browse products
          </button>
        </div>

        <div v-else class="items">
          <div v-for="it in items" :key="it.id" class="item">
            <img class="thumb" :src="imageFor(it.product?.id)" :alt="it.product?.name || 'product'" />
            <div class="info">
              <div class="name">{{ it.product?.name || "Unknown product" }}</div>
              <div class="meta">
                <span class="mono">#{{ it.product?.id ?? "—" }}</span>
                <span class="dot">•</span>
                <span>Qty {{ it.quantity }}</span>
              </div>
            </div>
            <div class="lineTotal mono">
              {{ formatPrice(lineTotal(it)) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Summary + pay -->
      <aside class="card summary">
        <h3 class="cardTitle">Payment summary</h3>

        <div class="sumRow">
          <span>Subtotal</span>
          <span class="mono">{{ formatPrice(subtotal) }}</span>
        </div>
        <div class="sumRow">
          <span>Shipping</span>
          <span class="mono">{{ formatPrice(shipping) }}</span>
        </div>
        <div class="divider"></div>
        <div class="sumRow total">
          <span>Total</span>
          <span class="mono">{{ formatPrice(total) }}</span>
        </div>

        <button
          class="btn btnPrimary full"
          @click="purchase"
          :disabled="purchasing || items.length === 0"
        >
          {{ purchasing ? "Processing..." : "Pay now" }}
        </button>

        <p class="hint">
          Payment will be charged from your wallet balance.
        </p>

        <div v-if="success" class="alert alertSuccess">
          <div class="alertTitle">Payment successful 🎉</div>
          <div class="alertBody">
            Order created: <span class="mono">#{{ success.orderId }}</span><br />
            New wallet balance: <span class="mono">{{ formatPrice(success.newBalance) }}</span>
          </div>

          <div class="successActions">
            <button class="btn btnGhost" @click="router.push('/orders')">Go to orders</button>
            <button class="btn btnGhost" @click="router.push('/products')">Continue shopping</button>
          </div>
        </div>
      </aside>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const items = ref([])
const loading = ref(false)
const purchasing = ref(false)
const error = ref("")
const success = ref(null)

async function loadCart() {
  loading.value = true
  error.value = ""
  success.value = null

  try {
    const res = await fetch(`${API_BASE_URL}/cart`, {
      method: "GET",
      credentials: "include",
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Request failed: ${res.status}`
      throw new Error(msg)
    }
    items.value = Array.isArray(data) ? data : []
  } catch (e) {
    error.value = e?.message || "Unknown error"
    items.value = []
  } finally {
    loading.value = false
  }
}

function imageFor(id) {
  return `https://picsum.photos/seed/product-${id || "x"}/260/220`
}

function lineTotal(it) {
  const p = Number(it?.product?.price ?? 0)
  const q = Number(it?.quantity ?? 0)
  if (Number.isNaN(p) || Number.isNaN(q)) return 0
  return p * q
}

const subtotal = computed(() => items.value.reduce((sum, it) => sum + lineTotal(it), 0))
const shipping = computed(() => (items.value.length > 0 ? 5 : 0))
const total = computed(() => subtotal.value + shipping.value)

async function purchase() {
  purchasing.value = true
  error.value = ""
  success.value = null

  try {
    const res = await fetch(`${API_BASE_URL}/purchase`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: total.value }),
    })

    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Request failed: ${res.status}`
      throw new Error(msg)
    }

    // result: { wallet: updatedWallet, order }
    success.value = {
      orderId: data?.order?.id ?? "—",
      newBalance: data?.wallet?.balance ?? null,
    }

    // چون بک‌اند cart رو خالی می‌کنه، همونجا cart رو دوباره لود کن (برای صفر شدن آیتم‌ها)
    await loadCart()
  } catch (e) {
    error.value = e?.message || "Could not complete purchase."
  } finally {
    purchasing.value = false
  }
}

function formatPrice(price) {
  if (price === null || price === undefined || price === "") return "—"
  const n = Number(price)
  if (Number.isNaN(n)) return String(price)
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n)
}

onMounted(loadCart)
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

.grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr;
}
@media (min-width: 960px) {
  .grid { grid-template-columns: 1.2fr 0.8fr; }
}

.card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  padding: 16px;
}

.cardHead { display:flex; justify-content: space-between; align-items: baseline; }
.cardTitle { margin:0; font-size: 16px; }
.cardSub { margin:0; color: rgba(233,237,247,0.55); font-size: 13px; }

.items { margin-top: 10px; display:grid; gap: 12px; }
.item {
  display: grid;
  grid-template-columns: 84px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: 14px;
  background: rgba(0,0,0,0.25);
  border: 1px solid rgba(255,255,255,0.10);
}

.thumb {
  width: 84px;
  height: 70px;
  border-radius: 12px;
  object-fit: cover;
  border: 1px solid rgba(255,255,255,0.12);
}

.name { font-weight: 900; }
.meta {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(233,237,247,0.6);
  display:flex; gap:8px; align-items:center;
}
.dot { opacity: 0.6; }

.lineTotal { font-weight: 900; }

.summary { position: sticky; top: 16px; height: fit-content; }

.sumRow {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  color: rgba(233,237,247,0.85);
}
.total { font-size: 16px; font-weight: 900; }

.divider { height:1px; background: rgba(255,255,255,0.12); margin: 12px 0; }

.btn {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: white;
  cursor: pointer;
  font-weight: 900;
}
.btn:hover { background: rgba(255,255,255,0.12); }
.btnPrimary { background: rgba(99,102,241,0.25); border-color: rgba(99,102,241,0.45); }
.btnGhost { background: transparent; }
.full { width: 100%; margin-top: 10px; }

.hint { margin-top: 10px; font-size: 12px; color: rgba(233,237,247,0.6); }

.alert {
  max-width: 1100px;
  margin: 0 auto 14px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,0.12);
  background: rgba(255,255,255,0.06);
}
.alertError { border-color: rgba(239,68,68,0.35); }
.alertSuccess { border-color: rgba(34,197,94,0.35); }

.alertTitle { font-weight: 900; margin-bottom: 6px; }
.alertBody { color: rgba(233,237,247,0.75); }

.successActions { margin-top: 12px; display:flex; gap: 10px; flex-wrap: wrap; }

.center { text-align: center; }

.spinner {
  width: 28px; height: 28px;
  border: 3px solid rgba(255,255,255,0.2);
  border-top: 3px solid #6366f1;
  border-radius: 50%;
  margin: 0 auto 10px;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.empty { margin-top: 12px; color: rgba(233,237,247,0.7); }

.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
</style>
