<template>
    <main class="wrap">
        <div class="topBar">
            <button class="back" @click="router.back()">← Back</button>
        </div>

        <div v-if="error" class="alert">{{ error }}</div>

        <div v-else-if="loading" class="card center">
            <div class="spinner"></div>
            Loading product...
        </div>

        <section v-else-if="product" class="layout">
            <div class="media card">
                <img class="hero" :src="imageFor(product)" :alt="product.title" />
            </div>

            <div class="card details">
                <div class="head">
                    <h1 class="title">{{ product.title }}</h1>
                    <div class="price">{{ formatPrice(product.price) }}</div>
                </div>

                <p class="desc">
                    {{ product.description || "No description provided." }}
                </p>

                <div class="info">
                    <div class="row">
                        <span class="k">Product ID</span>
                        <span class="v mono">{{ product.id }}</span>
                    </div>

                    <div class="row" v-if="product.category?.id">
                        <span class="k">Category</span>
                        <span class="v">{{ product.category.id }}</span>
                    </div>
                </div>
                <div class="actions">
                    <button class="btn btnPrimary" @click="addToCart" :disabled="adding || !product">
                        {{ adding ? "Adding..." : "Add to cart" }}
                    </button>
                    <button class="btn btnGhost" @click="goProducts">Back to products</button>
                    <button class="btn btnGhost" @click="router.push('/cart')">Go to cart</button>
                </div>

                <p v-if="toast" class="toast">{{ toast }}</p>

                <details class="raw">
                    <summary>Debug (raw response)</summary>
                    <pre>{{ product }}</pre>
                </details>
            </div>
        </section>

        <div v-else class="card center">Product not found.</div>
    </main>
</template>

<script setup>
import { onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:81/api"

const product = ref(null)
const loading = ref(false)
const error = ref("")

async function loadProduct() {
    loading.value = true
    error.value = ""

    try {
        const res = await fetch(`${API_BASE_URL}/product/${route.params.id}`, {
            credentials: "include",
        })

        const data = await res.json().catch(() => null)

        if (!res.ok) {
            const msg = (data && (data.message || data.error)) || `Request failed: ${res.status}`
            throw new Error(msg)
        }

        product.value = data
    } catch (e) {
        error.value = e?.message || "Unknown error"
        product.value = null
    } finally {
        loading.value = false
    }
}

function imageFor(p) {
  return p?.imageUrl || `https://picsum.photos/seed/product-${p?.id}/1200/900`
}

function formatPrice(price) {
    if (price === null || price === undefined || price === "") return "—"
    const n = Number(price)
    if (Number.isNaN(n)) return String(price)
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n)
}

function goProducts() {
    router.push("/products")
}

const adding = ref(false)
const toast = ref("") // پیام موفقیت/خطا

async function addToCart() {
    if (!product.value?.id) return
    adding.value = true
    toast.value = ""

    try {
        const res = await fetch(`${API_BASE_URL}/cart`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                productId: product.value.id,
                quantity: 1,
            }),
        })

        const data = await res.json().catch(() => null)

        if (!res.ok) {
            const msg = (data && (data.message || data.error)) || `Request failed: ${res.status}`
            throw new Error(msg)
        }

        toast.value = data?.message || "Added to cart."
    } catch (e) {
        toast.value = e?.message || "Could not add to cart."
    } finally {
        adding.value = false
    }
}
onMounted(loadProduct)
</script>

<style scoped>
.wrap {
    min-height: 100vh;
    padding: 28px 16px;
    background: #0b1020;
    color: #e9edf7;
    font-family: ui-sans-serif, system-ui;
}

.toast{
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(34,197,94,0.15);
  border: 1px solid rgba(34,197,94,0.3);
  color: #d6ffe3;
  font-weight: 700;
  font-size: 13px;
}

.topBar {
    max-width: 1100px;
    margin: 0 auto 14px;
}

.back {
    background: transparent;
    border: none;
    color: #a9b0ff;
    cursor: pointer;
    font-weight: 700;
}

.alert {
    max-width: 1100px;
    margin: 0 auto 14px;
    padding: 12px;
    border-radius: 12px;
    background: rgba(239, 68, 68, 0.2);
    border: 1px solid rgba(239, 68, 68, 0.4);
}

.center {
    text-align: center;
}

.layout {
    max-width: 1100px;
    margin: 0 auto;
    display: grid;
    gap: 14px;
    grid-template-columns: 1fr;
}

@media (min-width: 960px) {
    .layout {
        grid-template-columns: 1.1fr 0.9fr;
    }
}

.card {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    overflow: hidden;
}

.media {
    padding: 0;
}

.hero {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    aspect-ratio: 16/12;
}

.details {
    padding: 16px;
}

.head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
}

.title {
    margin: 0;
    font-size: 26px;
    letter-spacing: -0.02em;
}

.price {
    font-weight: 900;
    font-size: 18px;
}

.desc {
    margin: 12px 0 0;
    color: rgba(233, 237, 247, 0.7);
    line-height: 1.6;
}

.info {
    margin-top: 14px;
}

.row {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.10);
}

.row:last-child {
    border-bottom: none;
}

.k {
    color: rgba(233, 237, 247, 0.6);
    font-size: 13px;
}

.v {
    font-weight: 700;
}

.mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.actions {
    margin-top: 16px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.btn {
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: white;
    cursor: pointer;
    font-weight: 800;
}

.btn:hover {
    background: rgba(255, 255, 255, 0.12);
}

.btnPrimary {
    background: rgba(99, 102, 241, 0.25);
    border-color: rgba(99, 102, 241, 0.45);
}

.btnPrimary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btnGhost {
    background: transparent;
}

.raw {
    margin-top: 14px;
}

pre {
    background: #050814;
    padding: 12px;
    border-radius: 12px;
    overflow: auto;
    font-size: 12px;
}
</style>
