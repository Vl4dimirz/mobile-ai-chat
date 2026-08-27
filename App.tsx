import { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

// The backend keeps the AI key server-side (never ship keys in a mobile app).
const API = "https://docchat-sigma.vercel.app/api/mobilechat";

// In React Native you build UI from <View>/<Text> instead of <div>/<span>.
// Same React you know — useState, props, components — just native pieces.
type Msg = { role: "user" | "assistant"; content: string };

export default function App() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi! I'm your mobile AI assistant. Ask me anything." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<Msg>>(null);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply ?? "..." }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Network error — check your connection and try again." },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>AI Chat</Text>
        <Text style={styles.subtitle}>React Native · Expo</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View
              style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.aiBubble]}
            >
              <Text style={item.role === "user" ? styles.userText : styles.aiText}>
                {item.content}
              </Text>
            </View>
          )}
        />

        {busy && (
          <View style={styles.typing}>
            <ActivityIndicator size="small" color="#888" />
            <Text style={styles.typingText}>thinking…</Text>
          </View>
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Message…"
            placeholderTextColor="#999"
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || busy) && styles.sendBtnOff]}
            onPress={send}
            disabled={!input.trim() || busy}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// StyleSheet is like CSS, but it's a JS object with camelCase keys.
// Layout is Flexbox by default (no display:flex needed).
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0a0a0a" },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", letterSpacing: 0.5 },
  subtitle: {
    color: "#777",
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginTop: 2,
  },
  list: { padding: 16, gap: 10 },
  bubble: { maxWidth: "85%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  userBubble: { alignSelf: "flex-end", backgroundColor: "#fff", borderBottomRightRadius: 4 },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#262626",
    borderBottomLeftRadius: 4,
  },
  userText: { color: "#000", fontSize: 15, lineHeight: 21 },
  aiText: { color: "#eaeaea", fontSize: 15, lineHeight: 21 },
  typing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 6,
  },
  typingText: { color: "#888", fontSize: 13 },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#222",
    backgroundColor: "#0a0a0a",
  },
  input: {
    flex: 1,
    maxHeight: 120,
    backgroundColor: "#161616",
    color: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  sendBtn: { backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12 },
  sendBtnOff: { backgroundColor: "#333" },
  sendText: { color: "#000", fontWeight: "700", fontSize: 14 },
});
