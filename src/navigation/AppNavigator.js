import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";

import LoadingState from "../components/LoadingState";
import ScreenContainer from "../components/ScreenContainer";
import { useAuth } from "../context/AuthContext";
import DashboardScreen from "../screens/DashboardScreen";
import ExpenseFormScreen from "../screens/ExpenseFormScreen";
import ExpensesScreen from "../screens/ExpensesScreen";
import AuthScreen from "../screens/AuthScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { colors } from "../theme";

const RootStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    primary: colors.primary,
    border: colors.border,
  },
};

const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: "800" },
};

const tabIcon = (label, color) => <Text style={{ color, fontWeight: "800" }}>{label}</Text>;

const TabsNavigator = () => (
  <Tabs.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: colors.card,
        borderTopColor: colors.border,
        height: 70,
        paddingBottom: 10,
        paddingTop: 10,
      },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.mutedText,
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: "700",
      },
    }}
  >
    <Tabs.Screen
      name="DashboardTab"
      component={DashboardScreen}
      options={{
        title: "Dashboard",
        tabBarIcon: ({ color }) => tabIcon("●", color),
      }}
    />
    <Tabs.Screen
      name="ExpensesTab"
      component={ExpensesScreen}
      options={{
        title: "Expenses",
        tabBarIcon: ({ color }) => tabIcon("■", color),
      }}
    />
    <Tabs.Screen
      name="ProfileTab"
      component={ProfileScreen}
      options={{
        title: "Profile",
        tabBarIcon: ({ color }) => tabIcon("▲", color),
      }}
    />
  </Tabs.Navigator>
);

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={AuthScreen} />
    <AuthStack.Screen name="Register" component={AuthScreen} />
  </AuthStack.Navigator>
);

const AppNavigator = () => {
  const { authLoading, isAuthenticated } = useAuth();

  if (authLoading) {
    return (
      <ScreenContainer scroll={false} contentStyle={{ justifyContent: "center" }}>
        <LoadingState label="Restoring your session..." />
      </ScreenContainer>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator screenOptions={screenOptions}>
        {isAuthenticated ? (
          <>
            <RootStack.Screen
              name="Home"
              component={TabsNavigator}
              options={{ headerShown: false }}
            />
            <RootStack.Screen
              name="ExpenseForm"
              component={ExpenseFormScreen}
              options={{ title: "Expense" }}
            />
          </>
        ) : (
          <RootStack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{ headerShown: false }}
          />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
