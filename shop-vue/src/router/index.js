import { createRouter, createWebHistory } from 'vue-router'

import ProfileView from '@/views/ProfileView.vue'
import OrdersView from '@/views/OrdersView.vue'
import OrderDetailsView from '@/views/OrderDetailsView.vue'
import WalletView from '@/views/WalletView.vue'
import ProductDetailsView from '@/views/ProductDetailsView.vue'
import ProductsView from '@/views/ProductsView.vue'
import Login from '@/views/LoginView.vue'
import Logout from "@/views/LogoutView.vue"
import CartView from '@/views/CartView.vue'
import CheckoutView from '@/views/CheckoutView.vue'

const routes = [
  {
    path: "/",
    redirect: "/login",
  },
  { path: '/login', name: 'Login', component: Login },
  {
    path: '/profile',
    name: 'Profile',
    component: ProfileView,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: OrdersView,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders/:id',
    name: 'OrderDetails',
    component: OrderDetailsView,
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/wallet',
    name: 'Wallet',
    component: WalletView,
    meta: { requiresAuth: true }
  },
  {
    path: '/Products',
    name: 'Products',
    component: ProductsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/Products/:id',
    name: 'ProductDetails',
    component: ProductDetailsView,
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/Cart',
    name: 'Cart',
    component: CartView,
    meta: { requiresAuth: true }
  },
  {
    path: "/checkout",
    name: "Checkout",
    component: CheckoutView,
    meta: { requiresAuth: true }
  },
  {
    path: "/logout",
    component: Logout,
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
