import { useRouter } from "expo-router";
import { useState, useMemo, useCallback } from "react";
import { 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View, 
  TextInput 
} from "react-native";
import { Image } from "expo-image";
import { 
  Users, 
  ArrowRight, 
  Shield, 
  Lock, 
  Heart, 
  MapPin, 
  Bell,
  Clock,
  Search,
  Sparkles
} from "lucide-react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useCircleTrust } from "@/lib/circletrust-state";
import { CircleHatchingOverlaySimplified } from "@/components/circle-hatching-overlay-simplified";
import "./HomePage.css";

// Mock data for discovery
const exploreItems = [
  {
    id: "1",
    title: "Quiet Coffee Meetup",
    category: "Coffee",
    vibe: "Calm",
    description: "Intentional morning coffee for deep thinkers and slow talkers.",
    distance: 2.1,
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600"
  },
  {
    id: "2",
    title: "Bookstore Walk",
    category: "Books",
    vibe: "Intellectual",
    description: "A slow wandering through local archives and hidden paper gems.",
    distance: 4.3,
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600"
  },
  {
    id: "3",
    title: "Prayer & Reflection Circle",
    category: "Faith",
    vibe: "Spiritual",
    description: "A silent space for shared reflection and communal presence.",
    distance: 3.0,
    image: "https://images.unsplash.com/photo-1499209974431-9dac3adaf471?w=600"
  },
  {
    id: "4",
    title: "Wellness Walk",
    category: "Wellness",
    vibe: "Refresh",
    description: "Mindful movement through green spaces to reset your rhythm.",
    distance: 1.8,
    image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600"
  },
  {
    id: "5",
    title: "Creative Canvas Night",
    category: "Creative",
    vibe: "Flow",
    description: "Low-pressure art sessions for quiet creative exploration.",
    distance: 6.5,
    image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600"
  },
  {
    id: "6",
    title: "Silent Study Block",
    category: "Study",
    vibe: "Focused",
    description: "Shared focused work sessions in the city's quietest nooks.",
    distance: 2.5,
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600"
  }
];

const categories = ["All", "Coffee", "Wellness", "Faith", "Books", "Creative", "Study", "Walking"];

type PlaceSuggestion = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
};

export default function HomeScreen() {
  const router = useRouter();
  const {
    profile,
    completeCircleHatching,
    requestCirclePlacement,
    favorites,
    toggleFavorite,
    preferences,
    capacityPolicy
  } = useCircleTrust();

  const [isHatching, setIsHatching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [typedCity, setTypedCity] = useState(profile.city || "");
  
  // Parse initial radius from user preferences (e.g. "within 1–3 miles" -> 3)
  const initialRadius = useMemo(() => {
    const match = preferences.distanceRange.match(/(\d+)(?=\s*miles?)/);
    return match ? match[1] : "10";
  }, [preferences.distanceRange]);

  const [typedRadius, setTypedRadius] = useState(initialRadius);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion | null>(null);

  const searchPlaces = async (query: string) => {
    setSearchText(query);
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    // Mock search results
    const mockResults = [
      { id: "1", name: query + " City Center", address: "Main St, " + query, lat: 42.3601, lng: -71.0589 },
      { id: "2", name: "Central Park " + query, address: "Green St, " + query, lat: 40.7851, lng: -73.9683 },
      { id: "3", name: "The Quiet Library", address: "Reading Ln, " + query, lat: 51.5074, lng: -0.1278 },
      { id: "4", name: "Mindful Cafe", address: "Calm Blvd, " + query, lat: 34.0522, lng: -118.2437 },
      { id: "5", name: "Coffee Shop", address: "Near current location", lat: 42.3601, lng: -71.0589 },
    ].filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.address.toLowerCase().includes(query.toLowerCase()));
    
    setSuggestions(mockResults);
  };

  const selectPlace = (place: PlaceSuggestion) => {
    setSelectedPlace(place);
    setSearchText(place.name);
    setSuggestions([]);
    setTypedCity(place.name);
    // In production, we'd trigger a fresh fetch based on lat/lng
    console.log("Searching around:", place.lat, place.lng);
  };

  const maxDistance = useMemo(() => {
    return parseInt(typedRadius) || 10;
  }, [typedRadius]);

  const filteredItems = useMemo(() => {
    return exploreItems.filter((item) => {
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesDistance = item.distance <= maxDistance;
      const matchesFavorite = !favoritesOnly || favorites.includes(item.id);
      return matchesCategory && matchesDistance && matchesFavorite;
    });
  }, [selectedCategory, maxDistance, favoritesOnly, favorites]);

  const startCircleHatching = useCallback(() => {
    requestCirclePlacement();
    setIsHatching(true);
  }, [requestCirclePlacement]);

  const finishCircleHatching = useCallback(() => {
    completeCircleHatching();
    setIsHatching(false);
    router.push("/circle");
  }, [completeCircleHatching, router]);

  return (
    <ScreenContainer className="bg-[#0B0714]">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Topbar */}
        <View className="flex-row justify-between items-center px-6 pt-4 mb-8">
          <View className="flex-row items-center bg-white/[0.03] px-4 py-2 rounded-full border border-white/5">
            <MapPin size={16} color="#8B5CF6" />
            <Text className="ml-2 text-white font-bold text-xs">{profile.city || "Nearby"}</Text>
          </View>
          
          <View className="flex-row items-center gap-4">
            <TouchableOpacity className="h-10 w-10 bg-white/[0.03] rounded-xl items-center justify-center border border-white/5">
              <Bell size={20} color="white" />
              <View className="absolute top-2 right-2.5 h-2 w-2 bg-primary rounded-full border border-[#0B0714]" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => router.push("/profile")}
              className="flex-row items-center bg-white/[0.03] pl-1 pr-4 py-1 rounded-2xl border border-white/5"
            >
              <Image 
                source={profile.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200"} 
                className="h-8 w-8 rounded-xl"
                style={{ width: 32, height: 32 }}
              />
              <Text className="ml-3 text-white font-bold text-xs">{profile.firstName}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome Section with Atmospheric Bloom */}
        <View className="px-6 mb-8 relative overflow-hidden">
          {/* Top Left Purple Bloom (20% -10% from CSS) */}
          <View 
            className="absolute -top-20 left-0 w-80 h-80 bg-[#7C5CFF]/15 rounded-full blur-[80px]" 
            style={{ opacity: 0.8 }}
          />
          <Text className="text-h1 text-white relative z-10">Good evening, {profile.firstName} 👋</Text>
          <Text className="text-body text-muted mt-2 font-medium relative z-10">
            Discover intentional gatherings and local energy around {profile.city?.split(",")[0]}.
          </Text>
        </View>

        {/* Hero Card */}
        <View className="mx-6 mb-12 relative z-10 build-circle-card active:scale-[0.985]">
          <View className="rounded-[40px] bg-[#1A1429]/80 p-8 border border-white/10 overflow-hidden relative">
            {/* Bottom Right Navy Bloom (100% 100% from CSS) */}
            <View className="absolute -bottom-20 -right-20 w-80 h-80 bg-[#283078]/15 rounded-full blur-[60px]" />
            
            <View className="h-16 w-16 bg-[#8B5CF6]/20 rounded-[22px] items-center justify-center mb-6 border border-white/5 relative z-10">
              <Users size={32} color="#8B5CF6" />
            </View>
            
            <Text className="text-h1 text-white leading-tight mb-4 relative z-10">Ready to form your trusted circle?</Text>
            <Text className="text-body text-muted mb-8 relative z-10">
              We’ll match you with a small group based on your preferences, availability, and real-life rhythm.
            </Text>
            
            <TouchableOpacity 
              onPress={startCircleHatching}
              className="bg-[#8B5CF6] flex-row items-center justify-center py-5 rounded-[22px] shadow-2xl shadow-primary/20 relative z-10 primary-button active:scale-95"
            >
              <Text className="text-[#0B0714] font-bold text-lg mr-3">Build My Circle</Text>
              <ArrowRight size={22} color="#0B0714" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Explore Section with Atmospheric Glow */}
        <View className="mb-12 relative overflow-hidden">
          {/* Top Left Purple Glow (10% 0% from CSS) */}
          <View className="absolute -top-20 -left-10 w-72 h-72 bg-[#7C5CFF]/10 rounded-full blur-[70px]" />
          {/* Mid Right Navy Glow (90% 20% from CSS) */}
          <View className="absolute top-20 -right-20 w-64 h-64 bg-[#1E2864]/12 rounded-full blur-[60px]" />
          <View className="px-6 mb-6">
            <View className="flex-row justify-between items-end mb-4">
              <View>
                <Text className="text-h2 text-white">Explore local experiences</Text>
                <Text className="text-body text-textMuted mt-1">Curated vibes based on your filters</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/explore")}>
                <Text className="text-primary font-bold text-sm uppercase tracking-widest">View all</Text>
              </TouchableOpacity>
            </View>

            {/* Location Search Bar */}
            <View className="place-search mb-6 relative z-50">
              <View className="flex-row items-center bg-[#111118] border border-white/10 rounded-2xl px-4 py-1.5">
                <MapPin size={16} color="#8B5CF6" />
                <TextInput
                  value={searchText}
                  onChangeText={searchPlaces}
                  placeholder="Search city, address, or place"
                  placeholderTextColor="#8B839C"
                  className="flex-1 ml-3 text-white h-12 font-medium"
                />
              </View>

              {suggestions.length > 0 && (
                <View className="place-suggestions absolute top-[60px] left-0 right-0 bg-[#171720] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-[100]">
                  {suggestions.map((place) => (
                    <TouchableOpacity
                      key={place.id}
                      onPress={() => selectPlace(place)}
                      className="place-suggestion flex-row items-center px-4 py-4 border-b border-white/[0.03]"
                    >
                      <View className="h-8 w-8 bg-primary/10 rounded-full items-center justify-center mr-4">
                        <MapPin size={14} color="#8B5CF6" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-white font-bold text-sm">{place.name}</Text>
                        <Text className="text-textMuted text-xs mt-0.5">{place.address}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Inline Radius & Favorites Filters */}
            <View className="flex-row gap-3">
              <View className="w-[110px] flex-row items-center bg-white/[0.05] px-4 py-3 rounded-2xl border border-white/10">
                <Clock size={14} color="#8B5CF6" />
                <TextInput
                  value={typedRadius}
                  onChangeText={setTypedRadius}
                  placeholder="Miles"
                  placeholderTextColor="#8B839C"
                  keyboardType="numeric"
                  className="flex-1 ml-2 text-white text-xs font-bold"
                />
                <Text className="text-muted text-[10px] font-bold ml-1">mi</Text>
              </View>

              <TouchableOpacity 
                onPress={() => setFavoritesOnly(!favoritesOnly)}
                className={`w-[54px] items-center justify-center rounded-2xl border ${
                  favoritesOnly 
                    ? "bg-primary/20 border-primary shadow-lg shadow-primary/20" 
                    : "bg-white/[0.05] border-white/10"
                }`}
              >
                <Heart size={18} color={favoritesOnly ? "#8B5CF6" : "#8B839C"} fill={favoritesOnly ? "#8B5CF6" : "transparent"} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
            className="mb-6"
          >
            {categories.map((cat) => (
              <TouchableOpacity 
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`px-6 py-3 rounded-full border category-chip active:scale-95 ${
                  selectedCategory === cat 
                    ? "bg-primary/10 border-primary" 
                    : "bg-white/[0.03] border-white/10"
                }`}
              >
                <Text className={`font-bold text-sm ${selectedCategory === cat ? "text-primary" : "text-muted"}`}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View className="relative z-10">
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
            >
              {filteredItems.map((item) => (
                <DiscoveryCard key={item.id} item={item} />
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Trust / Why CircleTrust with Central Glow */}
        <View className="mx-6 mb-8 relative overflow-hidden why-card active:scale-[0.985]">
          {/* Mid Top Purple Glow (50% -20% from CSS) */}
          <View className="absolute -top-20 left-1/4 w-72 h-40 bg-[#7C5CFF]/08 rounded-full blur-[60px]" />
          {/* Mid Right Navy Glow (100% 30% from CSS) */}
          <View className="absolute top-1/4 -right-20 w-64 h-64 bg-[#1E2864]/10 rounded-full blur-[50px]" />
          
          <View className="p-8 rounded-[40px] bg-[#1A1429]/60 border border-white/5 relative overflow-hidden shadow-2xl">
            <View className="absolute top-0 right-0 w-32 h-32 bg-[#8B5CF6]/05 rounded-full blur-[30px]" />
            
            <View className="flex-row items-center mb-8 relative z-10">
              <View className="h-16 w-16 bg-[#8B5CF6]/10 rounded-full items-center justify-center mr-6 border border-[#8B5CF6]/20 shadow-inner">
                <Shield size={32} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className="text-h2 text-white">Why CircleTrust?</Text>
                <Text className="text-textMuted text-xs font-bold uppercase tracking-widest mt-1">Intimate · Safe · Real</Text>
              </View>
            </View>
  
            <View className="gap-6 relative z-10">
              <TrustItem icon={Lock} title="Private by design" desc="No public profiles or follower counts." />
              <TrustItem icon={Users} title="Small & trusted" desc="Groups built on real-life compatibility." />
              <TrustItem icon={Shield} title="Safety first" desc="Verified members and respectful spaces." />
              <TrustItem icon={Heart} title="Real connections" desc="Quality over quantity, always." />
            </View>
          </View>
        </View>
      </ScrollView>

      {isHatching && (
        <CircleHatchingOverlaySimplified
          memberCount={capacityPolicy.currentMemberCount}
          onComplete={finishCircleHatching}
        />
      )}
    </ScreenContainer>
  );
}

function DiscoveryCard({ item }) {
  const { favorites, toggleFavorite } = useCircleTrust();
  const isFavorited = favorites.includes(item.id);

  return (
    <TouchableOpacity 
      activeOpacity={0.9}
      className="w-[260px] rounded-[32px] bg-[#1D1630]/60 border border-white/5 overflow-hidden experience-card active:scale-[0.985]"
    >
      <View className="h-40 w-full">
        <Image 
          source={item.image} 
          className="h-full w-full" 
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
          transition={1000}
        />
        <View className="absolute inset-0 bg-black/10" />
        
        {/* Category Tag Overlay (Left) */}
        <View className="absolute top-3 left-3 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
          <Text className="text-white text-[10px] font-bold uppercase tracking-widest">{item.category}</Text>
        </View>

        {/* Heart Button (Right) */}
        <TouchableOpacity 
          onPress={() => toggleFavorite(item.id)}
          className={`absolute top-3 right-3 h-8 w-8 rounded-full items-center justify-center shadow-lg ${
            isFavorited ? "bg-[#8B5CF6] shadow-primary/40" : "bg-black/40 border border-white/10"
          }`}
        >
          <Heart size={14} color="white" fill={isFavorited ? "white" : "transparent"} />
        </TouchableOpacity>
      </View>
      
      <View className="p-4">
        <View className="flex-row justify-between items-start mb-1">
          <Text className="text-base font-bold text-white flex-1 mr-2" numberOfLines={1}>
            {item.title}
          </Text>
          <Text className="text-[10px] font-medium text-primary mt-1">{item.distance} mi</Text>
        </View>
        
        <Text className="text-textMuted text-xs leading-4 mb-4" numberOfLines={2}>
          {item.description}
        </Text>
        
        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center bg-primary/5 px-2 py-1 rounded-lg border border-primary/10">
            <Text className="text-primary text-[9px] font-bold uppercase tracking-tighter">{item.vibe}</Text>
          </View>
          <View className="h-6 w-6 bg-white/5 rounded-full items-center justify-center">
            <ArrowRight size={12} color="white" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TrustItem({ icon: Icon, title, desc }) {
  return (
    <View className="flex-row items-start">
      <View className="h-10 w-10 bg-white/5 rounded-2xl items-center justify-center mr-4 border border-white/5">
        <Icon size={18} color="#8B5CF6" />
      </View>
      <View className="flex-1">
        <Text className="text-white font-bold text-sm mb-1">{title}</Text>
        <Text className="text-textMuted text-xs leading-5">{desc}</Text>
      </View>
    </View>
  );
}
