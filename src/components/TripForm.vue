<script setup lang="ts">
import { type Trip } from '@/App.vue'
import { useWeatherService } from '@/service/useWeatherService'
import { useTripsStore } from '@/state/useTripsStore'
import { useQuery } from '@tanstack/vue-query'
import { computed, ref, type Ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const tripsStore = useTripsStore()

const formModel: Ref<Trip> = ref({} as Trip)
const errors = ref<Partial<Record<keyof Trip, string>>>({})
const tripLengthString = computed((): '-' | 'short' | 'medium' | 'long' => {
  if (!formModel.value?.length) return '-'
  const len = formModel.value.length
  if (len < 3) return 'short'
  if (len < 14) return 'medium'
  return 'long'
})

const validateForm = (): boolean => {
  errors.value = {}
  if (!formModel.value.name) {
    errors.value.name = 'Trip name is required'
  }
  if (!formModel.value.date) {
    errors.value.date = 'Start date is required'
  }
  if (!formModel.value.length || formModel.value.length < 1) {
    errors.value.length = 'Length must be at least 1 day'
  }
  return Object.keys(errors.value).length === 0
}

const submitHandler = () => {
  if (!validateForm()) {
    return
  }

  tripsStore.addTrip({
    name: formModel.value.name,
    description: formModel.value.description ?? '',
    date: formModel.value.date,
    length: formModel.value.length,
  })

  router.push('/')
}

const weatherService = useWeatherService();
const enabled = computed(() => !!formModel.value.name);
const { isFetching, data: geolocationInfo } = useQuery({
  queryKey: ['geolocation', formModel.value.name],
  queryFn: () => weatherService.getGeoLocationFromName(formModel.value.name ?? ''),
  enabled,
  staleTime: 2 * 60 * 1000,
});
</script>

<template>
  <form @submit.prevent="submitHandler">
    <div>
      <label for="tripName">Trip Name</label>
      <input id="tripName" type="text" v-model="formModel.name" />
      <p v-if="errors.name" class="error">{{ errors.name }}</p>
    </div>
    <div>
      <label for="tripDescription">Description</label>
      <textarea id="tripDescription" v-model="formModel.description" />
    </div>
    <div>
      <label for="tripDate">Start Date</label>
      <input id="tripDate" type="date" v-model="formModel.date" />
      <p v-if="errors.date" class="error">{{ errors.date }}</p>
    </div>
    <div>
      <label for="tripLength">Length (in days)</label>
      <input id="tripLength" type="number" min="1" v-model.number="formModel.length" />
      <p v-if="errors.length" class="error">{{ errors.length }}</p>
    </div>
    <button type="submit">Save Trip</button>
  </form>

  <RouterLink to="/">Back to overview</RouterLink>

  <p>Trip is {{ tripLengthString }}</p>
  <p>Geocoordinates <span v-if="isFetching">Loading...</span><span v-else>{{ geolocationInfo }}</span></p>
</template>

<style scoped>
.error {
  color: red;
}
</style>