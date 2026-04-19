import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, ActivityIndicator, AppState, Animated, Easing, Dimensions } from 'react-native';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { supabase } from './lib/supabase';
import { ThemeProvider } from './theme/ThemeContext';
import { TabFocusContext } from './lib/TabFocusContext';
import {
  refreshSmartReminder,
  scheduleDailyNotification,
  isDailyNotificationScheduled,
  requestNotificationPermission,
  randomMsgTemplate,
} from './lib/notifications';
import BottomNav     from './components/BottomNav';
import LoginScreen   from './screens/LoginScreen';
import HomeScreen    from './screens/HomeScreen';
import CoursesScreen from './screens/CoursesScreen';
import PracticeScreen from './screens/PracticeScreen';
import ProfileScreen from './screens/ProfileScreen';
import LessonScreen  from './screens/LessonScreen';
import RanksScreen   from './screens/RanksScreen';

const Stack = createNativeStackNavigator();
const { width: SCREEN_W } = Dimensions.get('window');

const TAB_NAMES = ['Home', 'Practice', 'Ranks', 'Profile'];

async function checkAndRefreshReminder(userId) {
  if (!userId) return;
  const today = new Date().toISOString().split('T')[0];
  const { data } = await supabase
    .from('user_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .eq('completed', true)
    .gte('completed_at', today + 'T00:00:00.000Z')
    .limit(1);
  const playedToday = (data?.length ?? 0) > 0;
  await refreshSmartReminder(playedToday);
}

async function showMessageNotification(senderName) {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;
  const { title, body } = randomMsgTemplate(senderName);
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { seconds: 1 },
  });
}

async function ensureDailyNotificationScheduled() {
  const granted = await requestNotificationPermission();
  if (!granted) return;
  const already = await isDailyNotificationScheduled();
  if (!already) await scheduleDailyNotification();
}

function MainTabs({ navigation }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [focusTick, setFocusTick] = useState(0);
  const slideX = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    setFocusTick(t => t + 1);
  }, []));

  const goTo = useCallback((idx) => {
    if (idx === activeIdx) return;
    setActiveIdx(idx);
    Animated.timing(slideX, {
      toValue: -idx * SCREEN_W,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeIdx, slideX]);

  const fakeState = { index: activeIdx, routes: TAB_NAMES.map(name => ({ name })) };
  const fakeNav   = { navigate: (name) => { const i = TAB_NAMES.indexOf(name); if (i >= 0) goTo(i); } };

  return (
    <TabFocusContext.Provider value={focusTick}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <Animated.View style={{ flex: 1, flexDirection: 'row', width: SCREEN_W * TAB_NAMES.length, transform: [{ translateX: slideX }] }}>
            <View style={{ width: SCREEN_W }}><HomeScreen    navigation={navigation} /></View>
            <View style={{ width: SCREEN_W }}><PracticeScreen navigation={navigation} /></View>
            <View style={{ width: SCREEN_W }}><RanksScreen   navigation={navigation} /></View>
            <View style={{ width: SCREEN_W }}><ProfileScreen  navigation={navigation} /></View>
          </Animated.View>
        </View>
        <BottomNav navigation={fakeNav} state={fakeState} />
      </View>
    </TabFocusContext.Provider>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const msgChannelRef = useRef(null);

  function subscribeToMessages(userId) {
    if (msgChannelRef.current) supabase.removeChannel(msgChannelRef.current);
    if (!userId) return;
    const channel = supabase
      .channel(`messages_inbox_${userId}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `to_user_id=eq.${userId}` },
        async (payload) => {
          const msg = payload.new;
          const { data: pref } = await supabase.from('users').select('msg_notifications').eq('id', userId).single();
          if (!pref?.msg_notifications) return;
          const { data: sender } = await supabase.from('users').select('username, email').eq('id', msg.from_user_id).single();
          const name = sender?.username || sender?.email?.split('@')[0] || 'Ktoś';
          await showMessageNotification(name);
        }
      ).subscribe();
    msgChannelRef.current = channel;
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkAndRefreshReminder(session?.user?.id);
      subscribeToMessages(session?.user?.id);
    }).catch(() => setSession(null));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      checkAndRefreshReminder(session?.user?.id);
      subscribeToMessages(session?.user?.id);
      if (session?.user?.id) ensureDailyNotificationScheduled();
    });

    const appStateSub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        supabase.auth.getUser().then(({ data: { user } }) => checkAndRefreshReminder(user?.id));
      }
    });

    return () => {
      subscription.unsubscribe();
      appStateSub.remove();
      if (msgChannelRef.current) supabase.removeChannel(msgChannelRef.current);
    };
  }, []);

  if (session === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F0508', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#00ee77" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0F0508' },
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          animation: 'slide_from_right',
          animationDuration: 280,
        }}>
          {!session ? (
            <Stack.Screen name="Login" component={LoginScreen}
              options={{ animation: 'fade', animationDuration: 320, gestureEnabled: false }}/>
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs}
                options={{ animation: 'fade', animationDuration: 280, gestureEnabled: false }}/>
              <Stack.Screen name="Lesson" component={LessonScreen}
                options={{ animation: 'slide_from_bottom', animationDuration: 380, fullScreenGestureEnabled: true, gestureEnabled: true }}/>
              <Stack.Screen name="Courses" component={CoursesScreen}
                options={{ animation: 'slide_from_right', animationDuration: 240 }}/>
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
