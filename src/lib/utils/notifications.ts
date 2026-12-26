/**
 * Notification utilities
 * Handles browser notifications and reminders
 */

let notificationsEnabled = true;

export const setNotificationsEnabled = (enabled: boolean): void => {
  notificationsEnabled = enabled;
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.log('This browser does not support desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Unable to request notification permission:', error);
      return false;
    }
  }

  return false;
};

export const showNotification = (title: string, body: string, icon?: string): boolean => {
  if (!notificationsEnabled || typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }

  try {
    new Notification(title, {
      body,
      icon: icon || '/logo.jpg',
      badge: '/logo.jpg',
    });
    return true;
  } catch (error) {
    console.error('Unable to show browser notification:', error);
    return false;
  }
};

const IST_OFFSET_MINUTES = 330;
const ONE_MINUTE_MS = 60 * 1000;

export const getNextReminderDelay = (reminderTime: string, now = new Date()): number | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(reminderTime);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  const indiaNow = new Date(now.getTime() + IST_OFFSET_MINUTES * ONE_MINUTE_MS);
  const nextReminder = new Date(Date.UTC(
    indiaNow.getUTCFullYear(),
    indiaNow.getUTCMonth(),
    indiaNow.getUTCDate(),
    hours,
    minutes
  ));

  if (nextReminder.getTime() <= indiaNow.getTime()) {
    nextReminder.setUTCDate(nextReminder.getUTCDate() + 1);
  }

  return nextReminder.getTime() - indiaNow.getTime();
};

export interface ReminderHandle {
  cancel: () => void;
}

export const scheduleReminder = (
  habitName: string,
  reminderTime: string,
  callback: () => void
): ReminderHandle | null => {
  if (getNextReminderDelay(reminderTime) === null) return null;

  let timeoutId: ReturnType<typeof setTimeout>;
  let isCancelled = false;

  const scheduleNext = () => {
    const nextDelay = getNextReminderDelay(reminderTime);
    if (nextDelay === null || isCancelled) return;

    console.log(`Scheduling reminder for ${habitName} at ${reminderTime} IST`);
    timeoutId = setTimeout(() => {
      if (isCancelled) return;
      showNotification(
        'Habitify Reminder',
        `Time to complete: ${habitName}`,
        '/logo.jpg'
      );
      callback();
      scheduleNext();
    }, nextDelay);
  };

  scheduleNext();

  return {
    cancel: () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    },
  };
};

export const clearReminder = (reminder: ReminderHandle): void => {
  reminder.cancel();
};
