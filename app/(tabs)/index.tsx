import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import 'react-native-url-polyfill/auto';
import CreateAccount from "../screens/CreateAccount";
import Home from "../screens/Home";
import LoginScreen from "../screens/LoginScreen";
import GroupsScreen from "../screens/GroupsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ChatScreen from "../screens/chatScreen";

const Stack = createNativeStackNavigator();

export default function Tabs() {
  return (
    <Stack.Navigator initialRouteName="LoginScreen">
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateAccount"
        component={CreateAccount}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Home"
        component={Home}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GroupsScreen"
        component={GroupsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
