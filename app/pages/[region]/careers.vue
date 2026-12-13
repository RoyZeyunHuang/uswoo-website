<template>
  <CareersView :region="String(route.params.region)" />
</template>

<script setup lang="ts">
import CareersView from "~/components/views/CareersView.vue";

const route = useRoute();
</script>
