<template>
  <main class="wrap">
    <header class="pageHead">
      <div>
        <h1 class="title">Products</h1>
        <p class="sub">Browse our latest items</p>
      </div>

      <div class="headActions">
        <input
          v-model="q"
          class="search"
          type="text"
          placeholder="Search by name..."
        />
        <button class="btn btnPrimary" @click="loadProducts" :disabled="loading">
          Refresh
        </button>
      </div>
    </header>

    <div v-if="error" class="alert">{{ error }}</div>

    <div v-else-if="loading" class="grid">
      <div v-for="n in 8" :key="n" class="card">
        <div class="skImg"></div>
        <div class="skLine w70"></div>
        <div class="skLine w45"></div>
      </div>
    </div>

    <div v-else-if="filtered.length === 0" class="card center">
      No products found.
    </div>

    <section v-else class="grid">
      <article
        v-for="p in filtered"
        :key="p.id"
        class="card product"
        role="button"
        tabindex="0"
        @click="goProduct(p.id)"
        @keydown.enter="goProduct(p.id)"
      >
        <div class="imgWrap">
          <img class="img" :src="imageFor(p)" :alt="p.title" loading="lazy" />
          <span v-if="p.category?.name" class="pill">{{ p.category.name }}</span>
        </div>

        <div class="body">
          <h3 class="name">{{ p.title }}</h3>

          <p class="desc" v-if="p.description">
            {{ p.description }}
          </p>
          <p class="desc" v-else>
            No description provided.
          </p>

          <div class="bottom">
            <div class="price">
              {{ formatPrice(p.price) }}
            </div>
            <div class="cta">View →</div>
          </div>
        </div>
      </article>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const products = ref([])
const loading = ref(false)
const error = ref("")
const q = ref("")

async function loadProducts() {
  loading.value = true
  error.value = ""

  try {
    const res = await fetch(`${API_BASE_URL}/product`, {
      credentials: "include",
    })

    const data = await res.json().catch(() => null)

    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || `Request failed: ${res.status}`
      throw new Error(msg)
    }

    products.value = Array.isArray(data) ? data : []
  } catch (e) {
    error.value = e?.message || "Unknown error"
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  if (!query) return products.value
  return products.value.filter(p => (p.title || "").toLowerCase().includes(query))
})

function goProduct(id) {
  router.push(`/products/${id}`)
}

function imageFor(p) {
  return p?.imageUrl || `https://picsum.photos/seed/product-${p?.id}/900/700`
}


function formatPrice(price) {
  if (price === null || price === undefined || price === "") return "—"
  // اگر price عدد بود
  const n = Number(price)
  if (Number.isNaN(n)) return String(price)
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n)
}

onMounted(loadProducts)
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

.headActions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search {
  width: min(360px, 70vw);
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.14);
  background: rgba(255,255,255,0.06);
  color: #fff;
  outline: none;
}

.search::placeholder { color: rgba(233,237,247,0.45); }

.btn {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(99,102,241,0.25);
  color: white;
  cursor: pointer;
  font-weight: 700;
}

.alert {
  max-width: 1100px;
  margin: 0 auto 14px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(239,68,68,0.2);
  border: 1px solid rgba(239,68,68,0.4);
}

.center { text-align: center; }

.grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(1, 1fr);
}

@media (min-width: 720px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1020px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}

.card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  overflow: hidden;
}

.product {
  cursor: pointer;
  transition: transform 0.05s ease, background 0.15s ease;
}
.product:hover { background: rgba(255,255,255,0.10); }
.product:active { transform: translateY(1px); }

.imgWrap {
  position: relative;
  aspect-ratio: 16/11;
  background: rgba(255,255,255,0.04);
}

.img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pill {
  position: absolute;
  left: 12px;
  top: 12px;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(0,0,0,0.35);
  border: 1px solid rgba(255,255,255,0.16);
  color: #fff;
  backdrop-filter: blur(10px);
}

.body { padding: 14px; }
.name { margin: 0; font-size: 16px; }
.desc {
  margin: 8px 0 0;
  font-size: 13px;
  color: rgba(233,237,247,0.7);
  line-height: 1.5;
  height: 40px;
  overflow: hidden;
}

.bottom {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price { font-weight: 800; }
.cta { color: rgba(233,237,247,0.75); font-weight: 700; }

/* Skeleton */
.skImg { height: 180px; background: rgba(255,255,255,0.08); }
.skLine { height: 12px; margin: 12px 14px 0; border-radius: 999px; background: rgba(255,255,255,0.10); }
.w70 { width: 70%; }
.w45 { width: 45%; }
</style>
