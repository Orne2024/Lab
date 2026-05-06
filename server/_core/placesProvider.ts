/**
 * Places Provider Abstraction
 * 
 * This module provides a pluggable interface for querying nearby places.
 * Currently implemented with Google Places API; Foursquare can be swapped in later.
 */

export interface PlaceResult {
  name: string;
  address: string;
  placeId: string;
  lat: number;
  lng: number;
  types: string[];
  rating?: number;
  userRatingsTotal?: number;
}

export interface PlacesProviderConfig {
  apiKey: string;
  provider: "google" | "foursquare";
}

export interface NearbyPlacesQuery {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  types: string[];
  keyword?: string;
}

export interface PlacesProvider {
  queryNearbyPlaces(query: NearbyPlacesQuery): Promise<PlaceResult[]>;
}

/**
 * Google Places API implementation
 */
class GooglePlacesProvider implements PlacesProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async queryNearbyPlaces(query: NearbyPlacesQuery): Promise<PlaceResult[]> {
    if (!this.apiKey) {
      console.warn("[PlacesProvider] Google Places API key not configured");
      return [];
    }

    try {
      const typeFilter = query.types.map((t) => `type:${t}`).join(" OR ");
      const keywordFilter = query.keyword ? `keyword:"${query.keyword}"` : "";
      const textQuery = `${typeFilter} ${keywordFilter}`.trim();

      const url = "https://places.googleapis.com/v1/places:searchNearby";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": this.apiKey,
        },
        body: JSON.stringify({
          locationRestriction: {
            circle: {
              center: {
                latitude: query.latitude,
                longitude: query.longitude,
              },
              radius: query.radiusMeters,
            },
          },
          includedTypes: query.types,
          maxResultCount: 10,
          rankPreference: "DISTANCE",
          languageCode: "en",
        }),
      });

      if (!response.ok) {
        console.error("[PlacesProvider] Google Places API error:", response.status, response.statusText);
        return [];
      }

      const data = (await response.json()) as { places?: Array<{ name: string; formattedAddress: string; location: { latitude: number; longitude: number }; types: string[]; rating?: number; userRatingsTotal?: number }> };
      return (data.places || []).map((place) => ({
        name: place.name,
        address: place.formattedAddress,
        placeId: place.name, // Google's new API uses 'name' as the identifier
        lat: place.location.latitude,
        lng: place.location.longitude,
        types: place.types,
        rating: place.rating,
        userRatingsTotal: place.userRatingsTotal,
      }));
    } catch (error) {
      console.error("[PlacesProvider] Error querying Google Places:", error);
      return [];
    }
  }
}

/**
 * Foursquare Places API implementation (stub for future use)
 */
class FoursquarePlacesProvider implements PlacesProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async queryNearbyPlaces(_query: NearbyPlacesQuery): Promise<PlaceResult[]> {
    // TODO: Implement Foursquare integration
    console.warn("[PlacesProvider] Foursquare provider not yet implemented");
    return [];
  }
}

/**
 * Factory function to create a places provider
 */
export function createPlacesProvider(config: PlacesProviderConfig): PlacesProvider {
  if (config.provider === "foursquare") {
    return new FoursquarePlacesProvider(config.apiKey);
  }
  return new GooglePlacesProvider(config.apiKey);
}
