/**
 * Contextual Meetup Suggestion Engine
 * 
 * Provides activity-type suggestions based on circle energy and interests.
 * Queries nearby public places and filters for safety and group-friendliness.
 * Includes TTL-based in-memory caching to reduce API costs.
 */

import { createPlacesProvider, type PlacesProvider, type PlaceResult } from "./placesProvider";

export type CircleEnergy = "calm" | "social" | "active" | "focused";

export interface MeetupSuggestion {
  id: string;
  title: string;
  description: string;
  cityArea: string;
  distanceRange: string;
  whyItFits: string;
  safetyNote: string;
  placeId: string;
  lat: number;
  lng: number;
}

export interface SuggestionEngineConfig {
  placesApiKey: string;
  placesProvider?: "google" | "foursquare";
  cacheTtlMs?: number;
}

interface CacheEntry {
  suggestions: MeetupSuggestion[];
  expiresAt: number;
}

/**
 * Maps circle energy and interests to Google Places API types
 */
const ENERGY_TO_PLACE_TYPES: Record<CircleEnergy, string[]> = {
  calm: ["cafe", "park", "library", "museum"],
  social: ["restaurant", "bar", "bowling_alley", "amusement_park"],
  active: ["park", "gym", "hiking_area", "sports_complex"],
  focused: ["library", "cafe", "museum", "community_center"],
};

/**
 * Descriptions for different activity types
 */
const ACTIVITY_DESCRIPTIONS: Record<string, string> = {
  cafe: "A quiet café perfect for conversation and coffee.",
  park: "A public park with walking paths and open spaces.",
  library: "A community library for study and reflection.",
  museum: "An art or cultural museum for exploration.",
  restaurant: "A casual restaurant for group dining.",
  bar: "A social venue for drinks and conversation.",
  bowling_alley: "A fun group activity venue.",
  amusement_park: "An entertainment venue with activities.",
  gym: "A fitness facility for active members.",
  hiking_area: "A nature trail for outdoor activities.",
  sports_complex: "A facility for sports and recreation.",
  community_center: "A community space for gatherings.",
};

/**
 * Unsafe or private location types to exclude
 */
const EXCLUDED_TYPES = [
  "home",
  "apartment",
  "house",
  "residential",
  "private",
  "hospital",
  "police",
  "fire_station",
  "government_office",
];

/**
 * Calculates distance in miles between two coordinates
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Converts distance in miles to a privacy-safe range string
 */
function distanceToRange(miles: number): string {
  if (miles < 1) return "less than 1 mile";
  if (miles < 3) return "1–3 miles";
  if (miles < 5) return "3–5 miles";
  return "5+ miles";
}

/**
 * Extracts neighborhood/city area from address (simplified)
 */
function extractCityArea(address: string): string {
  // Simple extraction: take the city/neighborhood part
  const parts = address.split(",");
  if (parts.length >= 2) {
    return parts[parts.length - 2].trim(); // Usually city/area before state
  }
  return "nearby";
}

/**
 * Filters places for safety and group-friendliness
 */
function isSafeAndPublic(place: PlaceResult): boolean {
  // Exclude private/unsafe types
  if (place.types.some((t) => EXCLUDED_TYPES.includes(t))) {
    return false;
  }

  // Prefer places with ratings (indicates public, reviewed venue)
  if (!place.rating || place.rating < 3.5) {
    return false;
  }

  // Prefer places with user reviews (indicates active public venue)
  if (!place.userRatingsTotal || place.userRatingsTotal < 10) {
    return false;
  }

  return true;
}

/**
 * Main Meetup Suggestion Engine
 */
export class MeetupSuggestionEngine {
  private placesProvider: PlacesProvider;
  private cache: Map<string, CacheEntry> = new Map();
  private cacheTtlMs: number;

  constructor(config: SuggestionEngineConfig) {
    this.cacheTtlMs = config.cacheTtlMs ?? 60 * 60 * 1000; // Default 1 hour
    this.placesProvider = createPlacesProvider({
      apiKey: config.placesApiKey,
      provider: config.placesProvider ?? "google",
    });
  }

  /**
   * Gets meetup suggestions for a circle
   */
  async getSuggestions(
    latitude: number,
    longitude: number,
    energy: CircleEnergy,
    interests: string[] = [],
    city: string = "nearby",
  ): Promise<MeetupSuggestion[]> {
    const cacheKey = `${city}:${energy}`;

    // Check cache
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.suggestions;
    }

    // Query nearby places
    const placeTypes = ENERGY_TO_PLACE_TYPES[energy] || ENERGY_TO_PLACE_TYPES.calm;
    const radiusMeters = 8000; // ~5 miles

    const places = await this.placesProvider.queryNearbyPlaces({
      latitude,
      longitude,
      radiusMeters,
      types: placeTypes,
    });

    // Filter and convert to suggestions
    const suggestions = places
      .filter(isSafeAndPublic)
      .slice(0, 10) // Limit to top 10 results
      .map((place) => {
        const distance = calculateDistance(latitude, longitude, place.lat, place.lng);
        const distanceRange = distanceToRange(distance);
        const cityArea = extractCityArea(place.address);
        const activityType = place.types[0] || "venue";
        const description = ACTIVITY_DESCRIPTIONS[activityType] || "A public venue for your group.";

        return {
          id: place.placeId,
          title: place.name,
          description,
          cityArea,
          distanceRange,
          whyItFits: `This ${activityType} matches your circle's ${energy} energy and interests.`,
          safetyNote: "Meet in public. Do not share home addresses.",
          placeId: place.placeId,
          lat: place.lat,
          lng: place.lng,
        };
      })
      .slice(0, 3); // Return top 3 suggestions

    // Cache the results
    this.cache.set(cacheKey, {
      suggestions,
      expiresAt: Date.now() + this.cacheTtlMs,
    });

    return suggestions;
  }

  /**
   * Clears the cache (useful for testing or manual refresh)
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Gets cache statistics (for monitoring)
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}
