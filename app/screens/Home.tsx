import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import ProfileScreen from './ProfileScreen';
import Discussions from './list';
import GroupsScreen from './GroupsScreen'; 
import { auth, db } from '../../firebaseConfig';
import { ref, update } from "firebase/database";
import { PINK } from '../../constants/COLOR';

const Tab = createBottomTabNavigator();

export default function HomeScreen({ navigation }) {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) {
      navigation.reset({ routes: [{ name: 'LoginScreen' }] });
      return;
    }

    const userRef = ref(db, `users/${auth.currentUser.uid}`);

    const setUserActive = async () => {
      try {
        await update(userRef, { isActive: true });
        setIsActive(true);
      } catch (error) {
        console.error("Error updating isActive: ", error);
      }
    };

    setUserActive();

    return () => {
      if (auth.currentUser) {
        update(userRef, { isActive: false }).catch((error) =>
          console.error("Error updating isActive on unmount: ", error)
        );
      }
    };
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Discussions') iconName = 'chatbubbles-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          else if (route.name === 'Groups') iconName = 'people-outline';
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: PINK.primary,
        tabBarInactiveTintColor: PINK.textLight,
        tabBarStyle: { backgroundColor: PINK.light },
      })}
    >
      <Tab.Screen name="Discussions" component={Discussions} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
