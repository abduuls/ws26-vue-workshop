import { defineStore } from "pinia";
import type { Trip } from "@/App.vue";
import { computed, ref, watch } from "vue";

const STORAGE_KEY = 'trips';

function loadTrips(): Trip[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        return [];
    }
    try {
        return JSON.parse(stored) as Trip[];
    } catch {
        return [];
    }
}

export const useTripsStore = defineStore('trips', () => {
    const trips = ref<Trip[]>(loadTrips());

    watch(trips, (newTrips) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newTrips));
    }, { deep: true });

    const tripsInFuture = computed(() => {
        const today = new Date().toISOString().slice(0, 10);
        return trips.value.filter(({ date }) => date >= today);
    });

    function getTripById(id: number): Trip | undefined {
        return trips.value.find((trip) => trip.id === id);
    }

    function addTrip(trip: Omit<Trip, 'id'>) {
        trips.value.push({ ...trip, id: Date.now() });
    }

    function removeTrip(id: number) {
        trips.value = trips.value.filter((trip) => trip.id !== id);
    }

    return { trips, getTripById, tripsInFuture, addTrip, removeTrip };
})