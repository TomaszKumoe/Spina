import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, AppState } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { supabase } from './lib/supabase';
import { ThemeProvider } from './theme/ThemeContext';
import { refreshSmartReminder } from './lib/notifications';
import LoginScreen    from './screens/LoginScreen';
import HomeScreen     from './screens/HomeScreen';
import CoursesScreen  from './screens/CoursesScreen';
import PracticeScreen from './screens/PracticeScreen';
import ProfileScreen  from './screens/ProfileScreen';
import LessonScreen   from './screens/LessonScreen';
import RanksScreen    from './screens/RanksScreen';

const Stack = createNativeStackNavigator();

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

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkAndRefreshReminder(session?.user?.id);
    }).catch(() => {
      setSession(null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      checkAndRefreshReminder(session?.user?.id);
    });

    // Odśwież przy powrocie apki z tła
    const appStateSub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        supabase.auth.getUser().then(({ data: { user } }) => {
          checkAndRefreshReminder(user?.id);
        });
      }
    });

    return () => {
      subscription.unsubscribe();
      appStateSub.remove();
    };
  }, []);

  if (session === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F0508', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#cc2200" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          {!session ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Home"     component={HomeScreen} />
              <Stack.Screen name="Courses"  component={CoursesScreen} />
              <Stack.Screen name="Practice" component={PracticeScreen} />
              <Stack.Screen name="Profile"  component={ProfileScreen} />
              <Stack.Screen name="Lesson"   component={LessonScreen} />
              <Stack.Screen name="Ranks"    component={RanksScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
