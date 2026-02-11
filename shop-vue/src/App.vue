<template>
  <div class="layout">
    <!-- Navbar -->
    <header class="navbar">
      <div class="navContainer">
        <div class="logo" @click="goHome">
          🛍 Shop
        </div>

        <nav class="navLinks">
          <RouterLink to="/" class="link">Home</RouterLink>
          <RouterLink to="/products" class="link">Products</RouterLink>
          <RouterLink to="/orders" class="link">Orders</RouterLink>
          <RouterLink to="/wallet" class="link">Wallet</RouterLink>
          <RouterLink to="/profile" class="link">Profile</RouterLink>
        </nav>

        <div class="navActions">
          <button class="logoutBtn" @click="logout">
            Logout
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="content">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="footer">
      © {{ year }} Shop. All rights reserved.
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router"

const router = useRouter()
const year = new Date().getFullYear()

function goHome() {
  router.push("/")
}

function logout() {
  router.push("/logout")
}
</script>

<style scoped>
/* ---------- Base Layout ---------- */
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0b1020;
  color: #e9edf7;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto;
}

.content {
  flex: 1;
  padding-top: 20px;
}

/* ---------- Navbar ---------- */
.navbar {
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
}

.navContainer {
  max-width: 1200px;
  margin: 0 auto;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.logo {
  font-weight: 800;
  font-size: 18px;
  cursor: pointer;
}

.navLinks {
  display: flex;
  gap: 18px;
}

.link {
  text-decoration: none;
  color: rgba(233, 237, 247, 0.8);
  font-weight: 500;
  transition: color 0.15s ease;
}

.link:hover {
  color: #ffffff;
}

.router-link-active {
  color: #6366f1;
  font-weight: 700;
}

/* ---------- Actions ---------- */
.navActions {
  display: flex;
  align-items: center;
}

.logoutBtn {
  border: 1px solid rgba(239, 68, 68, 0.4);
  background: rgba(239, 68, 68, 0.2);
  color: #fff;
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
}

.logoutBtn:hover {
  background: rgba(239, 68, 68, 0.3);
}

/* ---------- Footer ---------- */
.footer {
  text-align: center;
  padding: 14px;
  font-size: 13px;
  color: rgba(233, 237, 247, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .navLinks {
    display: none; /* بعداً می‌تونیم mobile menu بسازیم */
  }
}
</style>
