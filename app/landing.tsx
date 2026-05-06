import React from "react";
import { 
  ScrollView, 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  useWindowDimensions 
} from "react-native";
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  CalendarDays, 
  Heart, 
  CheckCircle, 
  PlayCircle, 
  Mail,
  Share2,
  Globe,
  MessageSquare,} from "lucide-react-native";
import { Link, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";

export default function LandingPage() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]} className="bg-white">
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        {/* Navbar */}
        <View className="mx-auto flex w-full max-w-7xl flex-row items-center justify-between px-6 py-6">
          <View className="flex flex-row items-center gap-3">
            <View className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-700">
              <Text className="font-bold text-white">C</Text>
            </View>
            <Text className="font-bold tracking-widest text-slate-950">CIRCLETRUST</Text>
          </View>

          {!isMobile && (
            <View className="flex flex-row items-center gap-4">
              <Link href="/auth?mode=login" asChild>
                <TouchableOpacity className="px-4 py-2">
                  <Text className="text-sm font-medium text-slate-600">Log In</Text>
                </TouchableOpacity>
              </Link>
              <Link href="/auth?mode=signup" asChild>
                <TouchableOpacity className="rounded-lg bg-purple-700 px-5 py-3 shadow-lg shadow-purple-200">
                  <Text className="text-sm font-semibold text-white">Sign Up</Text>
                </TouchableOpacity>
              </Link>
            </View>
          )}

          {isMobile && (
            <Link href="/auth?mode=signup" asChild>
              <TouchableOpacity className="rounded-lg bg-purple-700 px-4 py-2 shadow-lg shadow-purple-200">
                <Text className="text-sm font-semibold text-white">Get Started</Text>
              </TouchableOpacity>
            </Link>
          )}
        </View>

        {/* Hero */}
        <View className={`mx-auto max-w-7xl px-6 py-16 ${isMobile ? "flex-col" : "flex-row items-center"} gap-12`}>
          <View className="flex-1">
            <Text className="text-5xl font-extrabold leading-tight text-slate-950 md:text-6xl">
              Find your circle.{" "}
              <Text className="text-purple-700">Build real connection.</Text>
            </Text>

            <Text className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              CircleTrust matches verified adults into small, private local 
              circles based on shared interests, goals, and values.
            </Text>

            <View className="mt-8 space-y-4">
              {[
                "Verified adults only (21+)",
                "Small circles of 5–6 people",
                "Exact locations stay private",
                "Meet in public, stay safe",
              ].map((item) => (
                <View key={item} className="flex flex-row items-center gap-3">
                  <CheckCircle size={20} color="#7e22ce" />
                  <Text className="text-slate-700">{item}</Text>
                </View>
              ))}
            </View>

            <View className="mt-10 flex flex-row flex-wrap gap-4">
              <Link href="/auth?mode=signup" asChild>
                <TouchableOpacity className="rounded-xl bg-purple-700 px-7 py-4 shadow-xl shadow-purple-200">
                  <Text className="font-semibold text-white">Join community</Text>
                </TouchableOpacity>
              </Link>

              <TouchableOpacity className="flex flex-row items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 shadow-md">
                <PlayCircle size={20} color="#7e22ce" />
                <Text className="font-semibold text-slate-950">Watch how it works</Text>
              </TouchableOpacity>
            </View>

            <Text className="mt-6 text-sm text-slate-500">
              Be the first to connect in your area. Join 1,000+ early members.
            </Text>
          </View>

          {/* Phone Mockups (simplified for RN) */}
          <View className="relative flex-1 items-center justify-center">
            <View className="absolute h-64 w-64 rounded-full bg-purple-200 blur-3xl opacity-50" />
            <View className="flex flex-row items-center justify-center -space-x-10">
              <PhoneMockup rotate="-rotate-12" title="Members" />
              <PhoneMockup main title="Sunday Growth Circle" />
              <PhoneMockup rotate="rotate-12" title="Chat" />
            </View>
          </View>
        </View>

        {/* Feature Strip */}
        <View id="features" className="bg-purple-50 py-16">
          <View className={`mx-auto max-w-7xl px-6 gap-8 ${isMobile ? "flex-col" : "flex-row justify-between"}`}>
            <Feature icon={<ShieldCheck size={24} color="#7e22ce" />} title="Verified & trusted">
              All members verify their identity. Circle members only see first names and verified badges.
            </Feature>

            <Feature icon={<Lock size={24} color="#7e22ce" />} title="Private by design">
              We use location only to calculate distance ranges. Exact locations are never shared.
            </Feature>

            <Feature icon={<Users size={24} color="#7e22ce" />} title="Small & intentional">
              Circles are limited to 5–6 members for deeper connection.
            </Feature>

            <Feature icon={<CalendarDays size={24} color="#7e22ce" />} title="Meet in public">
              Plan meetups in public places. Safety tools help protect everyone.
            </Feature>

            <Feature icon={<Heart size={24} color="#7e22ce" />} title="Built for real life">
              No endless scrolling. Just meaningful people and real friendships.
            </Feature>
          </View>
        </View>

        {/* How it works */}
        <View id="how" className="mx-auto max-w-7xl px-6 py-20">
          <Text className="text-center text-4xl font-bold text-slate-950">How it works</Text>
          <View className="mx-auto mt-3 h-1 w-14 rounded-full bg-purple-700" />

          <View className={`mt-16 gap-8 ${isMobile ? "flex-col" : "flex-row justify-between"}`}>
            {[
              ["1", "Create your profile", "Answer a few questions about your interests, goals, and availability."],
              ["2", "Verify your identity", "Upload ID and a selfie. Your information stays private and secure."],
              ["3", "Get matched", "We match you with nearby adults who share your interests and goals."],
              ["4", "Join your circle", "Your circle locks at 5–6 members. Chat privately and get to know each other."],
              ["5", "Meet in real life", "Plan a public meetup and build real, lasting connections."],
            ].map(([num, title, text]) => (
              <View key={num} className="flex-1 items-center text-center">
                <View className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100">
                  <Text className="font-bold text-purple-700">{num}</Text>
                </View>
                <Text className="mt-5 font-bold text-slate-950">{title}</Text>
                <Text className="mt-3 text-center text-sm leading-6 text-slate-600">{text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Safety */}
        <View 
          id="safety" 
          className="bg-purple-900 py-20 px-6"
          style={{ backgroundColor: '#17002f' }}
        >
          <View className={`mx-auto max-w-7xl items-center gap-12 ${isMobile ? "flex-col" : "flex-row"}`}>
            <View className="flex-1">
              <Text className="text-4xl font-bold text-white">Trust and safety come first</Text>
              <Text className="mt-5 leading-8 text-purple-100">
                Every feature at CircleTrust is built to protect your privacy, 
                identity, and experience.
              </Text>
            </View>

            <PhoneMockup main title="Safety Center" light />

            <View className="flex-1 space-y-5">
              {[
                "ID verification for everyone",
                "Location is private and never shared",
                "Circles are small and locked",
                "You’re in control with block & report",
                "We never sell your data",
              ].map((item) => (
                <View key={item} className="flex flex-row items-center gap-3">
                  <CheckCircle size={20} color="#d8b4fe" />
                  <Text className="text-white">{item}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Pricing */}
        <View id="pricing" className="mx-auto max-w-7xl px-6 py-20">
          <Text className="text-center text-4xl font-bold text-slate-950">Simple pricing</Text>
          <View className="mx-auto mt-3 h-1 w-14 rounded-full bg-purple-700" />

          <View className={`mt-14 gap-8 ${isMobile ? "flex-col" : "flex-row"}`}>
            <PricingCard 
              title="Free" 
              price="$0" 
              subtitle="/ forever" 
              features={[ 
                "Join one private circle", 
                "Access to core features", 
                "Chat and plan meetups", 
              ]} 
              button="Get started" 
              onPress={() => router.push("/auth?mode=signup")}
            /> 

            <PricingCard 
              popular 
              title="Premium" 
              price="$8" 
              subtitle="/ month" 
              features={[ 
                "Priority when new circles open", 
                "Faster rematching", 
                "Advanced preferences", 
              ]} 
              button="Try Premium" 
              onPress={() => router.push("/auth?mode=signup")}
            /> 

            <PricingCard 
              title="Verified Host" 
              price="$19" 
              subtitle="/ month" 
              features={[ 
                "Create and host circles", 
                "Verified Host badge", 
                "Priority support", 
              ]} 
              button="Learn more" 
              onPress={() => router.push("/auth?mode=signup")}
            /> 
          </View>
        </View>

        {/* Testimonials */}
        <View className="bg-purple-50 py-20">
          <Text className="text-center text-4xl font-bold text-slate-950">Real people. Real connection.</Text>
          <View className="mx-auto mt-3 h-1 w-14 rounded-full bg-purple-700" />

          <View className={`mx-auto mt-14 max-w-7xl px-6 gap-8 ${isMobile ? "flex-col" : "flex-row"}`}>
            <Testimonial 
              name="Jonah, 31" 
              text="I joined CircleTrust looking for accountability. Now I have a circle of friends I genuinely look forward to meeting every week." 
            /> 
            <Testimonial 
              name="Elena, 29" 
              text="The verification and privacy gave me peace of mind. It actually feels safe to meet new people again." 
            /> 
            <Testimonial 
              name="Maya, 33" 
              text="No endless swiping. Just real conversations and a small group that feels like home." 
            /> 
          </View>
        </View>

        {/* Final CTA */}
        <View className="bg-purple-950 px-6 py-16" style={{ backgroundColor: '#17002f' }}>
          <View className={`mx-auto max-w-7xl flex flex-col justify-between gap-8 ${isMobile ? "items-center" : "flex-row items-center"}`}>
            <View>
              <Text className="text-4xl font-bold text-white">Ready to find your circle?</Text>
              <Text className="mt-3 text-purple-100">
                Join the waitlist and be one of the first in your area.
              </Text>
            </View>

            <View className="flex w-full max-w-md flex-row items-center rounded-xl bg-white p-2">
              <TextInput 
                placeholder="Enter your email" 
                className="flex-1 px-4 text-slate-900 outline-none" 
              />
              <TouchableOpacity 
                className="rounded-lg bg-purple-700 px-6 py-3"
                onPress={() => router.push("/auth?mode=signup")}
              >
                <Text className="font-semibold text-white">Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View className="bg-slate-950 px-6 py-12" style={{ backgroundColor: '#0d001f' }}>
          <View className={`mx-auto max-w-7xl gap-10 ${isMobile ? "flex-col" : "flex-row justify-between"}`}>
            <View className="max-w-xs">
              <Text className="font-bold text-white">CIRCLETRUST</Text>
              <Text className="mt-4 text-sm leading-6 text-purple-100">
                Private local circles for verified adults who want meaningful 
                connection.
              </Text>
              <View className="mt-5 flex flex-row gap-4">
                <Share2 size={18} color="white" />
                <Globe size={18} color="white" />
                <MessageSquare size={18} color="white" />
              </View>
            </View>

            <FooterLinks title="Product" links={["How it works", "Features", "Pricing", "For hosts"]} /> 
            <FooterLinks title="Company" links={["About us", "Safety", "Blog", "Contact"]} /> 
            <FooterLinks title="Support" links={["Help center", "Guidelines", "Privacy policy", "Terms"]} />

            <View className="max-w-xs">
              <Text className="font-bold text-white">Stay in the loop</Text>
              <Text className="mt-3 text-sm text-purple-100">
                Get updates on new features, locations, and early access.
              </Text>
              <View className="mt-4 flex flex-row rounded-lg bg-white p-1">
                <TextInput 
                  placeholder="Email" 
                  className="min-w-0 flex-1 px-3 text-slate-900 outline-none" 
                />
                <TouchableOpacity className="rounded-md bg-purple-700 px-4 py-2">
                  <Mail size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function Feature({ 
  icon, 
  title, 
  children, 
}: { 
  icon: React.ReactNode; 
  title: string; 
  children: React.ReactNode; 
}) { 
  return ( 
    <View className="flex-1 items-center"> 
      <View className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow"> 
        {icon} 
      </View> 
      <Text className="mt-5 font-bold text-slate-950 text-center">{title}</Text> 
      <Text className="mt-3 text-center text-sm leading-6 text-slate-600">{children}</Text> 
    </View> 
  ); 
} 

function PhoneMockup({ 
  title, 
  main, 
  rotate, 
  light, 
}: { 
  title: string; 
  main?: boolean; 
  rotate?: string; 
  light?: boolean; 
}) { 
  return ( 
    <View 
      className={`${rotate || ""} ${ 
        main ? "z-20 h-[460px] w-[235px]" : "z-10 hidden h-[390px] w-[200px] opacity-90 md:flex" 
      } rounded-[40px] border-[10px] border-black bg-purple-950 p-5 shadow-2xl`}
      style={{ backgroundColor: '#12002a' }}
    > 
      <View className="mx-auto mb-5 h-5 w-20 rounded-full bg-black" /> 
      <Text className="text-xs text-purple-300">9:41</Text> 
      <Text className="mt-4 text-xl font-bold text-white">{title}</Text> 

      <View className="mt-6 space-y-4"> 
        <View className="rounded-xl bg-white/10 p-4"> 
          <Text className="text-sm font-semibold text-white">Your circle is ready</Text> 
          <Text className="mt-2 text-xs text-purple-100">5 members · Strong match</Text> 
        </View> 
        <View className="rounded-xl bg-white/10 p-4"> 
          <Text className="text-sm font-semibold text-white">First circle coffee</Text> 
          <Text className="mt-2 text-xs text-purple-100"> 
            Public meetup · 3 going 
          </Text> 
        </View> 
        {light && ( 
          <View className="rounded-xl bg-white p-4"> 
            <Text className="text-sm font-bold text-slate-900">Report or block</Text> 
            <Text className="mt-2 text-xs text-slate-600"> 
              Safety tools are private. 
            </Text> 
          </View> 
        )} 
      </View> 
    </View> 
  ); 
} 

function PricingCard({ 
  title, 
  price, 
  subtitle, 
  features, 
  button, 
  popular, 
  onPress,
}: { 
  title: string; 
  price: string; 
  subtitle: string; 
  features: string[]; 
  button: string; 
  popular?: boolean; 
  onPress?: () => void;
}) { 
  return ( 
    <View 
      className={`relative flex-1 rounded-2xl border p-8 shadow-sm ${ 
        popular ? "border-purple-700 shadow-purple-100" : "border-slate-200" 
      }`} 
    > 
      {popular && ( 
        <View className="absolute -top-4 left-1/2 -ml-12 rounded-full bg-purple-700 px-4 py-1"> 
          <Text className="text-xs font-bold text-white">Most popular</Text> 
        </View> 
      )} 

      <Text className="text-xl font-bold text-slate-950">{title}</Text> 
      <View className="mt-6 flex flex-row items-end gap-2"> 
        <Text className="text-5xl font-extrabold text-slate-950">{price}</Text> 
        <Text className="text-slate-500 mb-1">{subtitle}</Text> 
      </View> 

      <View className="mt-8 space-y-4"> 
        {features.map((f) => ( 
          <View key={f} className="flex flex-row items-center gap-3"> 
            <CheckCircle size={20} color="#7e22ce" />
            <Text className="text-sm text-slate-700">{f}</Text> 
          </View> 
        ))} 
      </View> 

      <TouchableOpacity 
        onPress={onPress}
        className={`mt-8 w-full rounded-xl py-3 items-center ${ 
          popular 
            ? "bg-purple-700" 
            : "border border-purple-700" 
        }`} 
      > 
        <Text className={`font-semibold ${popular ? "text-white" : "text-purple-700"}`}>{button}</Text> 
      </TouchableOpacity> 
    </View> 
  ); 
} 

function Testimonial({ name, text }: { name: string; text: string }) { 
  return ( 
    <View className="flex-1 rounded-2xl bg-white p-8 shadow-sm border border-slate-100"> 
      <Text className="text-4xl font-serif text-purple-700">“</Text> 
      <Text className="mt-2 leading-7 text-slate-700 italic">{text}</Text> 
      <Text className="mt-6 font-bold text-slate-950">— {name}</Text> 
    </View> 
  ); 
} 

function FooterLinks({ title, links }: { title: string; links: string[] }) { 
  return ( 
    <View> 
      <Text className="font-bold text-white">{title}</Text> 
      <View className="mt-4 space-y-2"> 
        {links.map((link) => ( 
          <TouchableOpacity key={link}><Text className="text-sm text-purple-100">{link}</Text></TouchableOpacity> 
        ))} 
      </View> 
    </View> 
  ); 
}
