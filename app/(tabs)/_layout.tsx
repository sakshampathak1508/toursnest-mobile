import { Tabs } from "expo-router";
import { Text, View } from "react-native";

import { colors } from "@/constants/theme";

function TabIcon({
  symbol,
  focused,
}: {
  symbol: string;
  focused: boolean;
}) {
  return (
    <View
      style={{
        width: 36,
        height: 28,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: focused ? "rgba(11,79,108,0.1)" : "transparent",
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: "700",
          color: focused ? colors.ocean : colors.stoneSoft,
        }}
      >
        {symbol}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.cream },
        headerTitleStyle: { fontWeight: "800", color: colors.oceanNavy },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.creamElev,
          borderTopColor: "rgba(11,79,108,0.1)",
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.ocean,
        tabBarInactiveTintColor: colors.stoneSoft,
        tabBarLabelStyle: { fontWeight: "700", fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "My Trips",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◈" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◎" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◉" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
