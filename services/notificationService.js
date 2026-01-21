import PushNotification from 'react-native-push-notification';

export const setupNotifications = () => {
  PushNotification.configure({
    onNotification: function (notification) {
      console.log('Notification received:', notification);
    },
    onRegistrationError: function (err) {
      console.error(err.message, err);
    },
    permissions: {
      alert: true,
      badge: true,
      sound: true,
    },
    popInitialNotification: true,
    requestPermissions: true,
  });

  PushNotification.createChannel({
    channelId: 'rfid-channel',
    channelName: 'RFID Giriş Sistemi',
    channelDescription: 'Bildirimler',
    soundName: 'default',
    importance: 4,
    vibrate: true,
  });
};

export const sendNotification = (title, message, data = {}) => {
  PushNotification.localNotification({
    channelId: 'rfid-channel',
    title,
    message,
    bigText: message,
    subText: message,
    soundName: 'default',
    vibrate: true,
    playSound: true,
    data,
  });
};

export const notifySuccessfulEntry = (userName, rfidTag, time) => {
  sendNotification(
    'Giriş Kaydı',
    `${userName} giriş yaptı - ${time}`,
    { userName, rfidTag, type: 'entry' }
  );
};
