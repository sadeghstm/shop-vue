<template>
    <main class="wrap">
        <header class="pageHead">
            <div>
                <h1 class="title">Cart</h1>
                <p class="sub">Review your items before checkout</p>
            </div>

            <div class="headActions">

                <button class="btn btnPrimary" @click="loadCart" :disabled="loading">
                    Refresh
                </button>
                <button class="btn btnGhost" @click="router.push('/products')">
                    Continue shopping
                </button>
            </div>
        </header>

        <div v-if="error" class="alert">{{ error }}</div>

        <section v-else-if="loading" class="card center">
            <div class="spinner"></div>
            Loading cart...
        </section>

        <section v-else class="grid">
            <!-- Items -->
            <div class="card">
                <div class="cardHead">
                    <h3 class="cardTitle">Items</h3>
                    <p class="cardSub">{{ items.length }} item(s)</p>
                </div>

                <div v-if="items.length === 0" class="empty">
                    Your cart is empty.
                </div>

                <div v-else class="items">
                    <div v-for="it in items" :key="it.id" class="item">
                        <img class="thumb" :src="imageFor(it.product?.id)" :alt="it.product?.title || 'product'"
                            loading="lazy" />

                        <div class="info">
                            <div class="name">{{ it.product?.title || "Unknown product" }}</div>
                            <div class="meta">
                                <span class="mono">#{{ it.product?.id ?? "—" }}</span>
                                <span class="dot">•</span>
                                <span>{{ it.product?.categoryId ? `Category ${it.product.categoryId}` : "—" }}</span>
                            </div>
                            <div class="price">{{ formatPrice(it.product?.price) }}</div>
                        </div>

                        <div class="qty">
                            <button class="iconBtn" @click="dec(it.product?.id)" :disabled="busy">
                                −
                            </button>
                            <div class="qtyNum">{{ it.quantity }}</div>
                            <button class="iconBtn" @click="inc(it.product?.id)" :disabled="busy">
                                +
                            </button>
                        </div>

                        <div class="lineTotal">
                            {{ formatPrice(lineTotal(it)) }}
                        </div>

                        <button class="remove" @click="removeItem(it.product?.id)" :disabled="busy">
                            Remove
                        </button>
                    </div>
                </div>
            </div>

            <!-- Summary -->
            <aside class="card summary">
                <h3 class="cardTitle">Summary</h3>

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

                <button class="btn btnPrimary full" :disabled="items.length === 0" @click="router.push('/checkout')">
                    Checkout
                </button>

                <p v-if="toast" class="toast">{{ toast }}</p>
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
const error = ref("")
const busy = ref(false)
const toast = ref("")

async function loadCart() {
    loading.value = true
    error.value = ""
    toast.value = ""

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

async function inc(productId) {
    if (!productId) return
    busy.value = true
    toast.value = ""
    try {
        const res = await fetch(`${API_BASE_URL}/cart`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId, quantity: 1 }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok) throw new Error((data && (data.message || data.error)) || "Failed to add")
        toast.value = data?.message || "Item increased."
        await loadCart()
    } catch (e) {
        toast.value = e?.message || "Could not increase."
    } finally {
        busy.value = false
    }
}

async function dec(productId) {
    if (!productId) return
    busy.value = true
    toast.value = ""
    try {
        const res = await fetch(`${API_BASE_URL}/cart/${productId}`, {
            method: "PATCH",
            credentials: "include",
        })
        const data = await res.json().catch(() => null)
        if (!res.ok) throw new Error((data && (data.message || data.error)) || "Failed to decrease")
        toast.value = data?.message || "Item decreased."
        await loadCart()
    } catch (e) {
        toast.value = e?.message || "Could not decrease."
    } finally {
        busy.value = false
    }
}

async function removeItem(productId) {
    if (!productId) return
    busy.value = true
    toast.value = ""
    try {
        const res = await fetch(`${API_BASE_URL}/cart/${productId}`, {
            method: "DELETE",
            credentials: "include",
        })
        const data = await res.json().catch(() => null)
        if (!res.ok) throw new Error((data && (data.message || data.error)) || "Failed to remove")
        toast.value = data?.message || "Removed."
        await loadCart()
    } catch (e) {
        toast.value = e?.message || "Could not remove."
    } finally {
        busy.value = false
    }
}

function imageFor(id) {
    return `https://picsum.photos/seed/product-${id || "x"}/260/220`
}

function formatPrice(price) {
    if (price === null || price === undefined || price === "") return "—"
    const n = Number(price)
    if (Number.isNaN(n)) return String(price)
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n)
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

.title {
    margin: 0;
    font-size: 28px;
}

.sub {
    margin: 6px 0 0;
    color: rgba(233, 237, 247, 0.6);
}

.headActions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.grid {
    max-width: 1100px;
    margin: 0 auto;
    display: grid;
    gap: 14px;
    grid-template-columns: 1fr;
}

@media (min-width: 960px) {
    .grid {
        grid-template-columns: 1.2fr 0.8fr;
    }
}

.card {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    padding: 16px;
}

.cardHead {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
}

.cardTitle {
    margin: 0;
    font-size: 16px;
}

.cardSub {
    margin: 0;
    color: rgba(233, 237, 247, 0.55);
    font-size: 13px;
}

.items {
    margin-top: 10px;
    display: grid;
    gap: 12px;
}

.item {
    display: grid;
    grid-template-columns: 84px 1fr auto auto auto;
    gap: 12px;
    align-items: center;
    padding: 12px;
    border-radius: 14px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid rgba(255, 255, 255, 0.10);
}

@media (max-width: 720px) {
    .item {
        grid-template-columns: 84px 1fr;
    }

    .qty,
    .lineTotal,
    .remove {
        justify-self: start;
    }
}

.thumb {
    width: 84px;
    height: 70px;
    border-radius: 12px;
    object-fit: cover;
    border: 1px solid rgba(255, 255, 255, 0.12);
}

.info .name {
    font-weight: 900;
}

.meta {
    margin-top: 4px;
    font-size: 12px;
    color: rgba(233, 237, 247, 0.6);
    display: flex;
    gap: 8px;
    align-items: center;
}

.dot {
    opacity: 0.6;
}

.price {
    margin-top: 6px;
    font-weight: 800;
}

.qty {
    display: flex;
    align-items: center;
    gap: 8px;
    justify-self: end;
}

.qtyNum {
    min-width: 26px;
    text-align: center;
    font-weight: 900;
}

.iconBtn {
    width: 34px;
    height: 34px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    cursor: pointer;
    font-size: 18px;
    line-height: 1;
}

.iconBtn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.iconBtn:hover {
    background: rgba(255, 255, 255, 0.10);
}

.lineTotal {
    justify-self: end;
    font-weight: 900;
}

.remove {
    justify-self: end;
    background: rgba(239, 68, 68, 0.20);
    border: 1px solid rgba(239, 68, 68, 0.40);
    color: #fff;
    padding: 8px 10px;
    border-radius: 12px;
    cursor: pointer;
    font-weight: 800;
}

.remove:disabled {
    opacity: .55;
    cursor: not-allowed;
}

.summary {
    position: sticky;
    top: 16px;
    height: fit-content;
}

.sumRow {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    color: rgba(233, 237, 247, 0.85);
}

.total {
    font-size: 16px;
    font-weight: 900;
}

.divider {
    height: 1px;
    background: rgba(255, 255, 255, 0.12);
    margin: 12px 0;
}

.btn {
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: white;
    cursor: pointer;
    font-weight: 900;
}

.btn:hover {
    background: rgba(255, 255, 255, 0.12);
}

.btnPrimary {
    background: rgba(99, 102, 241, 0.25);
    border-color: rgba(99, 102, 241, 0.45);
}

.btnGhost {
    background: transparent;
}

.full {
    width: 100%;
    margin-top: 10px;
}

.empty {
    margin-top: 12px;
    color: rgba(233, 237, 247, 0.7);
}

.toast {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(34, 197, 94, 0.15);
    border: 1px solid rgba(34, 197, 94, 0.3);
    color: #d6ffe3;
    font-weight: 800;
    font-size: 13px;
}

.mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.center {
    text-align: center;
}

.spinner {
    width: 28px;
    height: 28px;
    border: 3px solid rgba(255, 255, 255, 0.2);
    border-top: 3px solid #6366f1;
    border-radius: 50%;
    margin: 0 auto 10px;
    animation: spin 0.7s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
