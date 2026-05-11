import { useRouter } from "expo-router";
import { useState, useMemo } from "react";
import { 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View, 
  TextInput,
  FlatList
} from "react-native";
import { Image } from "expo-image";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Heart, 
  Search,
  Filter,
  ArrowRight,
  Coffee,
  BookOpen,
  Leaf,
  Palette,
  Lock,
  Sparkles
} from "lucide-react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useCircleTrust } from "@/lib/circletrust-state";

// Re-using the same data for consistency in this MVP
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
  },
  // Adding more mock items to fill the "View All" screen
  {
    id: "7",
    title: "Park Reflection Walk",
    category: "Walking",
    vibe: "Peaceful",
    description: "A gentle loop through the city's botanical gardens.",
    distance: 1.2,
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600"
  },
  {
    id: "8",
    title: "Acoustic Corner",
    category: "Music",
    vibe: "Intimate",
    description: "Soft acoustic sessions in a cozy local basement.",
    distance: 3.8,
    image: "https://images.unsplash.com/photo-1514525253344-f20387346123?w=600"
  }
];

const categories = ["All", "Coffee", "Wellness", "Faith", "Books", "Creative", "Study", "Walking", "Music"];

export default function ExploreScreen() {
  const router = useRouter();
  const { profile, favorites, toggleFavorite, preferences } = useCircleTrust();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const initialRadius = useMemo(() => {
    const match = preferences.distanceRange.match(/(\d+)(?=\s*miles?)/);
    return match ? match[1] : "10";
  }, [preferences.distanceRange]);

  const [radius, setRadius] = useState(initialRadius);

  const filtered = useMemo(() => {
    return exploreItems.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || 
                           item.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesDistance = item.distance <= (parseInt(radius) || 10);
      return matchesSearch && matchesCategory && matchesDistance;
    });
  }, [search, selectedCategory, radius]);

  return (
    <ScreenContainer className="bg-[#0B0714]">
      {/* Header */}
      <View className="px-6 pt-12 pb-6 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="h-10 w-10 bg-white/[0.03] rounded-xl items-center justify-center border border-white/10 mr-4"
          >
            <ArrowLeft size={20} color="white" />
          </TouchableOpacity>
          <View>
            <Text className="text-2xl font-bold text-white">All Experiences</Text>
            <Text className="text-muted text-xs font-bold uppercase tracking-widest">{profile.city || "Nearby"}</Text>
          </View>
        </View>
        <TouchableOpacity className="h-10 w-10 bg-white/[0.03] rounded-xl items-center justify-center border border-white/10">
          <Filter size={20} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      {/* Search & Radius */}
      <View className="px-6 mb-6">
        <View className="flex-row gap-3">
          <View className="flex-1 flex-row items-center bg-white/[0.05] border border-white/10 rounded-2xl px-4 py-3">
            <Search size={18} color="#8B839C" />
            <TextInput
              placeholder="Search experiences..."
              placeholderTextColor="#8B839C"
              value={search}
              onChangeText={setSearch}
              className="flex-1 ml-3 text-white font-medium"
            />
          </View>
          <View className="w-24 flex-row items-center bg-white/[0.05] border border-white/10 rounded-2xl px-3 py-3">
            <Clock size={14} color="#8B5CF6" />
            <TextInput
              keyboardType="numeric"
              value={radius}
              onChangeText={setRadius}
              className="flex-1 ml-2 text-white font-bold text-sm"
            />
            <Text className="text-muted text-[10px] ml-1">mi</Text>
          </View>
        </View>
      </View>

      {/* Categories */}
      <View className="mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, gap: 10 }}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              className={`px-6 py-2.5 rounded-full border ${
                selectedCategory === cat ? "bg-primary/20 border-primary" : "bg-white/[0.03] border-white/10"
              }`}
            >
              <Text className={`font-bold text-sm ${selectedCategory === cat ? "text-primary" : "text-muted"}`}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        renderItem={({ item }) => (
          <TouchableOpacity 
            activeOpacity={0.9}
            className="w-full rounded-[32px] bg-[#1A1429]/60 border border-white/5 overflow-hidden"
          >
            <View className="h-48 w-full">
              <Image source={item.image} className="h-full w-full" contentFit="cover" />
              <View className="absolute inset-0 bg-black/10" />
              
              <View className="absolute top-4 left-4 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                <Text className="text-white text-[10px] font-bold uppercase tracking-widest">{item.category}</Text>
              </View>

              <TouchableOpacity 
                onPress={() => toggleFavorite(item.id)}
                className={`absolute top-4 right-4 h-10 w-10 rounded-full items-center justify-center shadow-lg ${
                  favorites.includes(item.id) ? "bg-[#8B5CF6]" : "bg-black/40 border border-white/10"
                }`}
              >
                <Heart size={16} color="white" fill={favorites.includes(item.id) ? "white" : "transparent"} />
              </TouchableOpacity>
            </View>
            
            <View className="p-6">
              <View className="flex-row justify-between items-start mb-2">
                <Text className="text-xl font-bold text-white flex-1 mr-2">{item.title}</Text>
                <Text className="text-xs font-medium text-primary mt-1.5">{item.distance} mi away</Text>
              </View>
              
              <Text className="text-textMuted text-sm leading-5 mb-6" numberOfLines={2}>
                {item.description}
              </Text>
              
              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center bg-primary/5 px-3 py-1.5 rounded-xl border border-primary/10">
                  <Text className="text-primary text-[10px] font-bold uppercase tracking-widest">{item.vibe}</Text>
                </View>
                <View className="flex-row items-center">
                  <Text className="text-white/60 text-xs font-bold mr-2">Learn more</Text>
                  <View className="h-8 w-8 bg-white/5 rounded-full items-center justify-center">
                    <ArrowRight size={14} color="white" />
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
          <View className="py-20 items-center justify-center">
            <Sparkles size={48} color="#8B839C" opacity={0.3} />
            <Text className="text-muted mt-4 font-bold">No experiences found for your filters</Text>
            <TouchableOpacity onPress={() => {setSearch(""); setSelectedCategory("All"); setRadius(initialRadius);}} className="mt-4">
              <Text className="text-primary font-bold">Clear all filters</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </ScreenContainer>
  );
}
