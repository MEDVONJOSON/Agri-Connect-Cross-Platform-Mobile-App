import { Tabs } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import Colors from '../../constants/Colors';
import { DashboardIcon, MarketplaceIcon, ChatIcon, ProfileIcon, InvestmentIcon, Navigation, Map } from '../../components/icons';

export default function TabsLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '600',
          marginTop: -2,
        },
        tabBarItemStyle: {
          flex: 1,
          paddingVertical: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <DashboardIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: 'My Farm',
          tabBarIcon: ({ color, size }) => <Map size={size} color={color} {...({} as any)} />,
        }}
      />
      <Tabs.Screen
        name="marketplace"
        options={{
          title: 'Marketplace',
          tabBarIcon: ({ color, size }) => <MarketplaceIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="agri-ai"
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ color, size }) => <ChatIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="invest"
        options={{
          title: 'Invest',
          tabBarIcon: ({ color, size }) => <InvestmentIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="logistics"
        options={{
          title: 'Delivery',
          tabBarIcon: ({ color, size }) => <Navigation size={size} color={color} {...({} as any)} />,
        }}
      />
      <Tabs.Screen
        name="marketplace/payment"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="marketplace/[id]"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <ProfileIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
