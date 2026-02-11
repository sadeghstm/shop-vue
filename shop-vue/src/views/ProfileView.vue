<template>
  <main class="wrap">
    <!-- Header -->
    <header class="pageHead">
      <div>
        <p class="crumb">Account</p>
        <h1 class="title">Profile</h1>
        <p class="sub">Manage your personal info, security, and preferences.</p>
      </div>

      <div class="actions">
        <button class="btn btnGhost" @click="goEdit" :disabled="loading || !user">
          Edit Profile
        </button>

        <button class="btn btnDanger" @click="goDelete" :disabled="loading || !user">
          Delete Account
        </button>
      </div>
    </header>

    <!-- Alerts -->
    <div v-if="error" class="alert alertError">
      <div class="alertTitle">Couldn’t load profile</div>
      <div class="alertBody">{{ error }}</div>
      <button class="btn btnSmall" @click="loadProfile" :disabled="loading">
        Retry
      </button>
    </div>

    <!-- Skeleton -->
    <section v-else-if="loading" class="grid">
      <div class="card">
        <div class="skeletonLine w60"></div>
        <div class="skeletonLine w40"></div>
        <div class="skeletonBlock"></div>
      </div>

      <div class="card">
        <div class="skeletonLine w50"></div>
        <div class="skeletonLine w30"></div>
        <div class="skeletonBlock"></div>
      </div>
    </section>

    <!-- Content -->
    <section v-else class="grid">
      <!-- Profile summary -->
      <div class="card">
        <div class="profileTop">
          <div class="avatar" aria-hidden="true">
            {{ initials }}
          </div>
          <div class="profileMeta">
            <div class="nameRow">
              <h2 class="name">{{ user?.username || "—" }}</h2>
              <span class="badge">Active</span>
            </div>
            <p class="email">{{ user?.email || "—" }}</p>
            <p class="hint">Member since {{ formatDate(user?.createdAt) }}</p>
          </div>
        </div>

        <div class="divider"></div>

        <div class="infoList">
          <div class="info">
            <div class="k">User ID</div>
            <div class="v mono">{{ user?.id || "—" }}</div>
          </div>

          <div class="info">
            <div class="k">Phone</div>
            <div class="v">{{ user?.phone || "—" }}</div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="bottomActions">
          <button class="btn btnPrimary" @click="loadProfile" :disabled="loading">
            Refresh
          </button>
          <button class="btn btnGhost" @click="goWallet" :disabled="!user">
            Wallet
          </button>
          <button class="btn btnGhost" @click="goOrders" :disabled="!user">
            Orders
          </button>
        </div>
      </div>

      <!-- Account details -->
      <div class="card">
        <div class="cardHead">
          <h3 class="cardTitle">Account details</h3>
          <p class="cardSub">Your main contact and account information.</p>
        </div>

        <div class="details">
          <div class="field">
            <div class="label">Username</div>
            <div class="value">{{ user?.username || "—" }}</div>
          </div>

          <div class="field">
            <div class="label">Email</div>
            <div class="value">{{ user?.email || "—" }}</div>
          </div>

          <div class="field">
            <div class="label">Phone</div>
            <div class="value">{{ user?.phone || "—" }}</div>
          </div>

          <div class="field">
            <div class="label">Created</div>
            <div class="value">{{ formatDateTime(user?.createdAt) }}</div>
          </div>
        </div>

        <details class="raw">
          <summary>Debug (raw response)</summary>
          <pre>{{ userRaw }}</pre>
        </details>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()

const loading = ref(false)
const error = ref("")
const userRaw = ref(null)

// API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"
const USER_ROUTE = "/user" // GET /api/user (با کوکی)

let controller = null

const user = computed(() => {
  const p = userRaw.value
  if (!p || typeof p !== "object") return null
  return {
    id: p.id ?? p._id ?? "",
    username: p.username ?? "",
    email: p.email ?? "",
    phone: p.phone ?? "",
    createdAt: p.createdAt ?? null,
  }
})

const initials = computed(() => {
  const u = user.value?.username?.trim()
  if (!u) return "U"
  return u.slice(0, 2).toUpperCase()
})

// مسیرهایی که بعداً دقیقش رو می‌دی
const ROUTE_EDIT = "/profile/edit"
const ROUTE_DELETE = "/profile/delete"
const ROUTE_WALLET = "/wallet"
const ROUTE_ORDERS = "/orders"

async function loadProfile() {
  loading.value = true
  error.value = ""

  if (controller) controller.abort()
  controller = new AbortController()

  try {
    const res = await fetch(`${API_BASE_URL}${USER_ROUTE}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      signal: controller.signal,
    })

    const data = await res.json().catch(() => null)

    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || `Request failed: ${res.status}`
      throw new Error(msg)
    }

    userRaw.value = data
  } catch (e) {
    if (e?.name !== "AbortError") {
      error.value = e?.message || "Unknown error"
      userRaw.value = null
    }
  } finally {
    loading.value = false
  }
}

function goEdit() {
  router.push(ROUTE_EDIT)
}
function goDelete() {
  router.push(ROUTE_DELETE)
}
function goWallet() {
  router.push(ROUTE_WALLET)
}
function goOrders() {
  router.push(ROUTE_ORDERS)
}

function formatDate(iso) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString()
}
function formatDateTime(iso) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString()
}

onMounted(loadProfile)
onBeforeUnmount(() => {
  if (controller) controller.abort()
})
</script>

<style scoped>
/* ---------- Base ---------- */
.wrap {
  min-height: 100vh;
  padding: 28px 16px 60px;
  background: #0b1020;
  color: #e9edf7;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;
}

.title { margin: 0; font-size: 30px; letter-spacing: -0.02em; }
.sub { margin: 6px 0 0; color: rgba(233, 237, 247, 0.75); }
.crumb { margin: 0; color: rgba(233, 237, 247, 0.6); font-size: 13px; }

/* ---------- Layout ---------- */
.pageHead {
  max-width: 1100px;
  margin: 0 auto 18px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-end;
  flex-wrap: wrap;
}

.grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 960px) {
  .grid { grid-template-columns: 1.1fr 0.9fr; }
}

/* ---------- Cards ---------- */
.card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px;
  backdrop-filter: blur(10px);
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
  margin: 14px 0;
}

/* ---------- Profile summary ---------- */
.profileTop {
  display: flex;
  gap: 14px;
  align-items: center;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: rgba(99, 102, 241, 0.25);
  border: 1px solid rgba(99, 102, 241, 0.45);
  display: grid;
  place-items: center;
  font-weight: 800;
  color: #dfe3ff;
}

.profileMeta .email {
  margin: 4px 0 0;
  color: rgba(233, 237, 247, 0.8);
}

.nameRow {
  display: flex;
  align-items: center;
  gap: 10px;
}
.name { margin: 0; font-size: 20px; }
.badge {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.18);
  border: 1px solid rgba(34, 197, 94, 0.35);
  color: #bff7cf;
}
.hint { margin: 6px 0 0; color: rgba(233, 237, 247, 0.6); font-size: 13px; }

/* ---------- Info blocks ---------- */
.infoList {
  display: grid;
  gap: 10px;
}
.info {
  display: grid;
  gap: 4px;
}
.k {
  font-size: 12px;
  color: rgba(233, 237, 247, 0.6);
}
.v {
  font-size: 14px;
  color: #ffffff;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

/* ---------- Details card ---------- */
.cardHead { margin-bottom: 10px; }
.cardTitle { margin: 0; font-size: 16px; }
.cardSub { margin: 6px 0 0; color: rgba(233, 237, 247, 0.6); font-size: 13px; }

.details {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}

.field {
  padding: 12px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.10);
}

.label { font-size: 12px; color: rgba(233, 237, 247, 0.6); }
.value { margin-top: 6px; font-size: 14px; color: #fff; word-break: break-word; }

/* ---------- Buttons ---------- */
.actions, .bottomActions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn {
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: transform 0.04s ease, background 0.15s ease;
}

.btn:hover { background: rgba(255, 255, 255, 0.12); }
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }

.btnPrimary {
  background: rgba(99, 102, 241, 0.25);
  border-color: rgba(99, 102, 241, 0.45);
}
.btnPrimary:hover { background: rgba(99, 102, 241, 0.32); }

.btnGhost {
  background: transparent;
}

.btnDanger {
  background: rgba(239, 68, 68, 0.20);
  border-color: rgba(239, 68, 68, 0.42);
}
.btnDanger:hover { background: rgba(239, 68, 68, 0.28); }

.btnSmall {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 10px;
}

/* ---------- Alerts ---------- */
.alert {
  max-width: 1100px;
  margin: 0 auto 14px;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
}
.alertError {
  border-color: rgba(239, 68, 68, 0.35);
}
.alertTitle { font-weight: 800; margin-bottom: 6px; }
.alertBody { color: rgba(233, 237, 247, 0.75); }

/* ---------- Debug ---------- */
.raw { margin-top: 12px; }
pre {
  margin-top: 10px;
  background: #050814;
  color: #e9edf7;
  padding: 12px;
  border-radius: 12px;
  overflow: auto;
  font-size: 12px;
}

/* ---------- Skeleton ---------- */
.skeletonLine {
  height: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.10);
  margin-bottom: 10px;
}
.skeletonBlock {
  height: 90px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
}
.w60 { width: 60%; }
.w50 { width: 50%; }
.w40 { width: 40%; }
.w30 { width: 30%; }
</style>
