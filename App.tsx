import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal, ActivityIndicator } from 'react-native';
import { pick, types } from '@react-native-documents/picker';
import { loadLocalModel, generateLocalResponse } from './src/LlamaEngine';
import { saveChat, getChat } from './src/Database';

export default function App() {
  const [messages, setMessages] = useState<any[]>(getChat());
  const [input, setInput] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [handsOffMode, setHandsOffMode] = useState(false);
  const [sentryMode, setSentryMode] = useState(false);

  const handleLoadModel = async () => {
    try {
      const [res] = await pick({ type: [types.allFiles] });
      if (res && res.uri) {
        setIsLoading(true);
        setLoadingMessage('Loading Model (0%)...');
        const path = res.uri.replace('file://', '');
        
        const success = await loadLocalModel(path, (progress) => {
          setLoadingMessage(`Loading Model (${Math.round(progress * 100)}%)...`);
        });
        
        setIsLoading(false);
        if (success) {
          setModelLoaded(true);
          Alert.alert("Success", "Qwen Model Loaded Successfully!");
        } else {
          Alert.alert("Error", "Failed to load model.");
        }
      }
    } catch (err) {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    saveChat(newMsgs);
    setInput('');

    if (!modelLoaded) {
      Alert.alert("Hold on", "Please load your local Qwen model first by pressing the + button.");
      return;
    }

    setIsLoading(true);
    setLoadingMessage('JARVIS is thinking...');
    let botReply = '';
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      await generateLocalResponse(input, (token) => {
        botReply += token;
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content: botReply };
          return updated;
        });
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setIsDrawerOpen(true)}>
          <Text style={styles.menuIcon}>≡</Text>
        </TouchableOpacity>
        <Text style={styles.title}>JARVIS</Text>
        <TouchableOpacity><Text style={styles.pencilIcon}>✏️</Text></TouchableOpacity>
      </View>

      <ScrollView style={styles.chatArea} contentContainerStyle={{ paddingBottom: 20 }}>
        {messages.map((m, i) => (
          <View key={i} style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.botBubble]}>
            <Text style={{ color: m.role === 'user' ? '#fff' : '#000' }}>{m.content}</Text>
          </View>
        ))}
        {isLoading && <ActivityIndicator size="small" color="#3b82f6" style={{ alignSelf: 'flex-start', margin: 10 }} />}
      </ScrollView>

      <View style={styles.inputBar}>
        <TouchableOpacity onPress={handleLoadModel} style={styles.plusBtn}>
          <Text style={{ fontSize: 24, color: '#888' }}>+</Text>
        </TouchableOpacity>
        <TextInput 
          style={styles.input} placeholder="Message JARVIS..." placeholderTextColor="#888"
          value={input} onChangeText={setInput} multiline
        />
        <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Send</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={isDrawerOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.drawer}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 20 }}>JARVIS</Text>

            <TouchableOpacity style={styles.drawerItem} onPress={() => setHandsOffMode(!handsOffMode)}>
              <Text style={styles.drawerIcon}>✋</Text>
              <View>
                <Text style={styles.drawerTitle}>Hands Off Mode</Text>
                <Text style={styles.drawerSubtitle}>{handsOffMode ? 'Listening...' : 'Enable Background Mic'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.drawerItem} onPress={() => setSentryMode(!sentryMode)}>
              <Text style={styles.drawerIcon}>🛡️</Text>
              <View>
                <Text style={styles.drawerTitle}>Sentry Mode</Text>
                <Text style={styles.drawerSubtitle}>{sentryMode ? 'Camera Active' : 'Security Camera Off'}</Text>
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setIsDrawerOpen(false)}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Close Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={isLoading} transparent>
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={{ marginTop: 16, fontWeight: 'bold' }}>{loadingMessage}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#3b82f6', paddingTop: 40, paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 24, elevation: 5 },
  menuIcon: { fontSize: 24, color: '#333' },
  pencilIcon: { fontSize: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  chatArea: { flex: 1, backgroundColor: '#fff', borderRadius: 32, marginVertical: 16, padding: 16 },
  bubble: { padding: 12, borderRadius: 20, marginVertical: 6, maxWidth: '85%' },
  userBubble: { backgroundColor: '#3b82f6', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: '#f3f4f6', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  inputBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 28, padding: 8, marginBottom: 20, elevation: 5 },
  plusBtn: { padding: 8 },
  input: { flex: 1, marginHorizontal: 8, fontSize: 16, color: '#333', maxHeight: 100 },
  sendBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
  drawer: { width: '85%', backgroundColor: '#fff', marginTop: 40, marginBottom: 20, marginLeft: 10, borderRadius: 32, padding: 24, elevation: 10 },
  drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  drawerIcon: { fontSize: 24, marginRight: 16 },
  drawerTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  drawerSubtitle: { fontSize: 12, color: '#888', marginTop: 2 },
  closeBtn: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  loadingOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  loadingBox: { backgroundColor: '#fff', padding: 32, borderRadius: 24, alignItems: 'center' }
});