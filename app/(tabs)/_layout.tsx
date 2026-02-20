import { Tabs } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View, Text } from 'react-native';
import Colors from '../../constants/Colors';
import { DashboardIcon, MarketplaceIcon, ProfileIcon, FileText, ChatIcon, AIIcon } from '../../components/icons';

export default function TabsLayout() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const role = user?.role === 'buyer' ? 'buyer' : 'farmer';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: '#94A3B8',
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 0,
          height: 85,
          paddingBottom: 25,
          paddingTop: 12,
          backgroundColor: '#FFFFFF',
          elevation: 25,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <DashboardIcon size={focused ? 26 : 24} color={color} strokeWidth={focused ? 2.5 : 1.8} />
          ),
        }}
      />

      {(role === 'buyer' ? [
        { name: "marketplace/index", title: 'Market', Icon: MarketplaceIcon },
        { name: "orders", title: 'Purchases', Icon: FileText }
      ] : [
        { name: "orders", title: 'Sales', Icon: FileText },
        { name: "marketplace/index", title: 'Market', Icon: MarketplaceIcon }
      ]).map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused }) => (
              <tab.Icon size={focused ? 26 : 24} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            ),
          }}
        />
      ))}

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <ProfileIcon size={focused ? 26 : 24} color={color} strokeWidth={focused ? 2.5 : 1.8} />
          ),
        }}
      />

      {/* Hidden/Auxiliary Screens */}
      <Tabs.Screen
        name="agri-ai"
        options={{
          href: null,
          title: 'Agri AI',
          tabBarIcon: ({ color }) => <ChatIcon size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          href: null,
          title: 'My Farm',
          tabBarIcon: ({ color }) => <FileText size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="invest"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="logistics"
        options={{
          href: null,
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
    </Tabs>
  );
}
