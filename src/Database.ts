import { MMKV } from 'react-native-mmkv';
export const storage = new MMKV();

export const saveChat = (messages: any[]) => storage.set('chat_history', JSON.stringify(messages));
export const getChat = () => JSON.parse(storage.getString('chat_history') || '[]');

export const setPin = (pin: string) => storage.set('security_pin', pin);
export const checkPin = (pin: string) => storage.getString('security_pin') === pin;

export const saveAllowedFace = (name: string, base64Image: string) => {
  const faces = JSON.parse(storage.getString('allowed_faces') || '{}');
  faces[name] = base64Image;
  storage.set('allowed_faces', JSON.stringify(faces));
};