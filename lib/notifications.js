import * as Notifications from 'expo-notifications';

const NOTIFICATION_ID = 'daily-bio-reminder';
const REMINDER_HOUR   = 20;
const REMINDER_MINUTE = 0;

// Wiadomości gdy użytkownik nie grał dzisiaj
const IDLE_MESSAGES = [
  {
    title: '🧬 Twoje komórki tęsknią za lekcją!',
    body: 'Dziś jeszcze nie otworzyłeś Spina. DNA się nie nauczy samo — wróć na chwilę do biologii!',
  },
  {
    title: '🦠 Bakterie się mnożą, a Ty?',
    body: 'Co 20 minut bakteria dzieli się na dwa. Twoja wiedza potrzebuje podobnego wzrostu — zrób dziś lekcję!',
  },
  {
    title: '⚡ Brakuje Ci dzisiejszego impulsu!',
    body: 'Sygnał nerwowy czeka na start. Otwórz Spina i daj mózgowi to, czego potrzebuje.',
  },
  {
    title: '🫀 Serce bije — nauka czeka',
    body: 'Twój streak może zniknąć jak płytka nazębna. Wróć dziś i utrzymaj serię!',
  },
  {
    title: '🧪 Nieukończony eksperyment…',
    body: 'Każdy dzień bez nauki to nieużywane synapsy. Wróć do Spina i zakończ dziś laboratorium!',
  },
  {
    title: '🔬 Dziś zero lekcji? Jeszcze czas!',
    body: 'Jelito cienkie trawi bez przerwy — Ty możesz dać sobie chwilę przerwy, ale wróć do nauki!',
  },
  {
    title: '💊 Nie brałeś dziś dawki wiedzy',
    body: 'Organizm domaga się regulacji. Jedna lekcja Spina działa lepiej niż witamina C!',
  },
  {
    title: '🌡️ Homeostaza nauki zachwiana!',
    body: 'Twój organizm walczy o równowagę non-stop. Zadbaj też o równowagę wiedzy — zagraj dziś!',
  },
  {
    title: '🧠 Mózg woła o pożywkę',
    body: 'Neurony bez bodźców słabną. Wróć do Spina i zasilaj je wiedzą o biologii!',
  },
  {
    title: '🫁 Weź głęboki oddech… i otwórz lekcję',
    body: 'Dziś jeszcze nie grałeś. Jeden moduł, kilka minut — Twój układ oddechowy to przeżyje!',
  },
];

function randomMsg() {
  return IDLE_MESSAGES[Math.floor(Math.random() * IDLE_MESSAGES.length)];
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  false,
  }),
});

export async function requestNotificationPermission() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Wywoływane gdy użytkownik ukończył lekcję dziś — przesuń na jutro 20:00
export async function onUserPlayedToday() {
  const on = await isDailyNotificationScheduled();
  if (!on) return;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(REMINDER_HOUR, REMINDER_MINUTE, 0, 0);

  await _scheduleAt(tomorrow);
}

// Wywoływane przy otwarciu apki — scheduje inteligentnie na podstawie aktywności
export async function refreshSmartReminder(playedToday) {
  const on = await isDailyNotificationScheduled();
  if (!on) return;

  const now    = new Date();
  const today  = new Date();
  today.setHours(REMINDER_HOUR, REMINDER_MINUTE, 0, 0);

  let fireAt;
  if (playedToday) {
    // grał dziś → następne powiadomienie jutro
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    fireAt = tomorrow;
  } else if (now < today) {
    // nie grał i przed 20:00 → dziś 20:00
    fireAt = today;
  } else {
    // nie grał i po 20:00 → jutro 20:00
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    fireAt = tomorrow;
  }

  await _scheduleAt(fireAt);
}

// Pierwsze włączenie powiadomień — zaplanuj (dziś 20:00 lub jutro jeśli po 20:00)
export async function scheduleDailyNotification() {
  const now   = new Date();
  const today = new Date();
  today.setHours(REMINDER_HOUR, REMINDER_MINUTE, 0, 0);

  const fireAt = now < today ? today : (() => {
    const t = new Date(today);
    t.setDate(t.getDate() + 1);
    return t;
  })();

  await _scheduleAt(fireAt);
}

export async function cancelDailyNotification() {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
}

export async function isDailyNotificationScheduled() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.some(n => n.identifier === NOTIFICATION_ID);
}

async function _scheduleAt(date) {
  await cancelDailyNotification();
  const msg = randomMsg();
  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: { title: msg.title, body: msg.body, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
}
