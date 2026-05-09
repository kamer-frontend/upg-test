<script setup lang="ts">
import AppLayout from '@/components/layout/AppLayout.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import ToastStack from '@/components/ui/ToastStack.vue'
import { RouterView } from 'vue-router'
</script>

<template>
  <AppLayout>
    <RouterView />
  </AppLayout>
  <ToastStack />
  <ConfirmDialog />
</template>
