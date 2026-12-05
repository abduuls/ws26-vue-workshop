<script setup lang="ts">
import { useTripsStore } from '@/state/useTripsStore.ts';
import { storeToRefs } from 'pinia';
import TripListItem from './TripListItem.vue';

const tripsStore = useTripsStore();
const { trips } = storeToRefs(tripsStore);

const onTripDeleted = (id: number) => {
    alert(`Trip ${id} was deleted`);
}
</script>

<template>
  <p v-if="trips.length === 0">No trips yet. Add your first one!</p>
  <ul v-else>
    <TripListItem v-for="trip in trips" :key="trip.id" :trip="trip" @trip-deleted="onTripDeleted" />
  </ul>
</template>

<style scoped></style>