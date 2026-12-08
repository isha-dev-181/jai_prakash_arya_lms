const STORAGE_KEY = 'divyam_device_id';

export const getBrowserDeviceId = () => {
  const storedId = localStorage.getItem(STORAGE_KEY);
  if (storedId) return storedId;

  const deviceId = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  localStorage.setItem(STORAGE_KEY, deviceId);
  return deviceId;
};
