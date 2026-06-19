import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {NavigationContainer} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../constants/colors';
import HomeScreen from '../screens/HomeScreen';
import CreateBillScreen from '../screens/CreateBillScreen';
import BillsListScreen from '../screens/BillsListScreen';
import PreviewScreen from '../screens/PreviewScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function NewBillStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="NewBillForm" component={CreateBillScreen} />
      <Stack.Screen name="Preview" component={PreviewScreen} />
    </Stack.Navigator>
  );
}

function BillsStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="BillsList" component={BillsListScreen} />
      <Stack.Screen name="NewBill" component={CreateBillScreen} />
      <Stack.Screen name="Preview" component={PreviewScreen} />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="NewBill" component={CreateBillScreen} />
      <Stack.Screen name="Preview" component={PreviewScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: '#888787',
          tabBarStyle: {
            borderTopColor: colors.border,
            backgroundColor: colors.white,
            paddingBottom: 4,
            height: 56,
          },
          tabBarLabelStyle: {fontSize: 11, fontWeight: '500'},
          tabBarIcon: ({color, size}) => {
            const icons: Record<string, string> = {
              Home: 'home-outline',
              NewBill: 'file-plus-outline',
              Bills: 'file-multiple-outline',
              SettingsTab: 'cog-outline',
            };
            return <Icon name={icons[route.name] || 'help'} size={size} color={color} />;
          },
        })}>
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="NewBill" component={NewBillStack} options={{tabBarLabel: 'New Bill'}} />
        <Tab.Screen name="Bills" component={BillsStack} />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{tabBarLabel: 'Settings'}}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
