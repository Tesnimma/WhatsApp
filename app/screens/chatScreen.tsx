import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import { onValue, push, ref, set } from "firebase/database";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PINK } from "../../constants/COLOR";
import { auth, db } from "../../firebaseConfig";

interface Message {
  idmsg: string;
  sender: string;
  receiver: string;
  time: string;
  message?: string;
  type?: string;
  uri?: string;
  latitude?: number;
  longitude?: number;
}

interface ChatScreenProps {
  route: {
    params: {
      chatId?: string;
      chatUser?: any;
      currentId?: string;
      secondId?: string;
      user?: any;
      chatName?: string;
    };
  };
  navigation: any;
}

export default function ChatScreen({ route, navigation }: ChatScreenProps) {
  const params = route?.params;
  const { chatId, chatUser, currentId, secondId, user, chatName } = params || {};
  const currentUserId = currentId || auth.currentUser?.uid;
  const otherUserId = secondId || chatUser?.id;
  const otherUser = user || chatUser;

  const finalChatId =
    chatId ||
    (currentUserId && otherUserId
      ? currentUserId > otherUserId
        ? currentUserId + otherUserId
        : otherUserId + currentUserId
      : null); 

  useEffect(() => {
    if (!params) {
      Alert.alert("Error", "Navigation parameters are missing");
      navigation.goBack();
      return;
    }

    if (!finalChatId && (!currentUserId || !otherUserId)) {
      Alert.alert("Error", `Missing user information. Please try again.`);
      navigation.goBack();
      return;
    }
  }, [params, currentUserId, otherUserId, navigation, finalChatId]);

  if (!finalChatId) {
    return null;
  }

  const secondIsTypingRef = ref(
    db,
    `ALL_CHATS/${finalChatId}/${otherUserId}istyping`
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [recording, setRecording] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [playingSound, setPlayingSound] = useState<Audio.Sound | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);

  const flatListRef = useRef<FlatList<Message>>(null);

  const discussionRef = ref(db, `ALL_CHATS/${finalChatId}/MESSAGES`);

  useEffect(() => {
    const unsubscribeMessages = onValue(discussionRef, (snapshot) => {
      const all: Message[] = [];
      snapshot.forEach((msg) => {
        all.push(msg.val());
      });
      setMessages(all);
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100
      );
    });

    const unsubscribeTyping = onValue(secondIsTypingRef, (snapshot) => {
      setIsTyping(snapshot.val());
    });

    return () => {
      unsubscribeMessages();
      unsubscribeTyping();
      if (playingSound) {
        playingSound.unloadAsync();
      }
    };
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const isGroupChat = !!route.params.chatId;

    try {
      const newMsgRef = push(discussionRef);

      const messageData: Partial<Message> = {
        idmsg: newMsgRef.key,
        sender: currentUserId,
        time: new Date().toLocaleString(),
        message: input,
      };

      if (!isGroupChat) {
        messageData.receiver = otherUserId;
      }

      await set(newMsgRef, messageData); 

      setInput("");
    } catch (e) {
      console.log("SEND ERROR:", e);
      Alert.alert("Error", "Failed to send message");
    }
  };

  const pickImage = async () => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], 
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled) {
        const newMsgRef = push(discussionRef);
        await set(newMsgRef, {
          idmsg: newMsgRef.key,
          sender: currentUserId,
          receiver: otherUserId,
          time: new Date().toLocaleString(),
          type: "image",
          uri: result.assets[0].uri,
        });
      }
    } catch (e) {
      console.log("IMAGE SEND ERROR:", e);
      Alert.alert("Error", "Failed to send image. Please try again.");
    }
  };

  const sendLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Permission to access location was denied"
      );
      return;
    }

    try {
      let location = await Location.getCurrentPositionAsync({});
      const newMsgRef = push(discussionRef);
      await set(newMsgRef, {
        idmsg: newMsgRef.key,
        sender: currentUserId,
        receiver: otherUserId,
        time: new Date().toLocaleString(),
        type: "location",
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (e) {
      console.log("LOCATION SEND ERROR:", e);
      Alert.alert("Error", "Failed to send location");
    }
  };

  const openLocationInMaps = (latitude: number, longitude: number) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Error", "Unable to open maps");
    });
  };

  const playVoiceNote = async (uri: string, messageId: string) => {
    try {
      if (playingSound) {
        await playingSound.stopAsync();
        await playingSound.unloadAsync();
        setPlayingSound(null);

        if (playingMessageId === messageId) {
          setPlayingMessageId(null);
          return;
        }
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );

      setPlayingSound(sound);
      setPlayingMessageId(messageId);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingMessageId(null);
          sound.unloadAsync();
          setPlayingSound(null);
        }
      });
    } catch (error) {
      console.error("Error playing voice note:", error);
      Alert.alert("Error", "Failed to play voice note");
    }
  };

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Permission to access microphone was denied"
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recording", err);
      Alert.alert("Error", "Failed to start recording");
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      const newMsgRef = push(discussionRef);
      await set(newMsgRef, {
        idmsg: newMsgRef.key,
        sender: currentUserId,
        receiver: otherUserId,
        time: new Date().toLocaleString(),
        type: "voice",
        uri: uri,
      });
      setRecording(null);
    } catch (e) {
      console.log("VOICE SEND ERROR:", e);
      Alert.alert("Error", "Failed to send voice message");
    }
  };

  const receiverName =
    chatName ||
    otherUser?.nom ||
    otherUser?.name ||
    otherUser?.displayName ||
    otherUser?.email ||
    "Unknown User";
  return (
    <ImageBackground
      source={require("../../assets/images/bgwhatsapp.jpg")}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar style="light" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Ionicons
          name="person-circle-outline"
          size={40}
          color="#fff"
          style={{ marginLeft: 10 }}
        />
        <Text style={styles.headerTitle}>{receiverName}</Text>
      </View>

      <FlatList<Message>
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.idmsg}
        renderItem={({ item }) => {
          const isMe = item.sender === currentUserId;
          return (
            <View
              style={[
                styles.messageBubble,
                isMe ? styles.myBubble : styles.theirBubble,
              ]}
            >
              {item.type === "image" ? (
                <Image source={{ uri: item.uri }} style={styles.messageImage} />
              ) : item.type === "location" ? (
                <TouchableOpacity
                  onPress={() =>
                    openLocationInMaps(item.latitude!, item.longitude!)
                  }
                >
                  <View style={styles.locationContainer}>
                    <Ionicons name="location" size={24} color="#4285F4" />
                    <Text style={styles.locationText}>
                      View Location on Map
                    </Text>
                    <Text style={styles.coordsText}>
                      {item.latitude?.toFixed(6)}, {item.longitude?.toFixed(6)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ) : item.type === "voice" ? (
                <TouchableOpacity
                  onPress={() => playVoiceNote(item.uri!, item.idmsg)}
                  style={styles.voiceContainer}
                >
                  <Ionicons
                    name={
                      playingMessageId === item.idmsg
                        ? "pause-circle"
                        : "play-circle"
                    }
                    size={32}
                    color={isMe ? "#0B141A" : "#EDEDED"}
                  />
                  <Text style={styles.messageText}>
                    {playingMessageId === item.idmsg
                      ? "Playing..."
                      : "Voice message"}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.messageText}>{item.message}</Text>
              )}
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
          );
        }}
        contentContainerStyle={{ padding: 10, paddingBottom: 80 }}
      />

      {isTyping && (
        <Text style={styles.typingText}>{receiverName} is typing...</Text>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <View style={styles.inputRow}>
          <TouchableOpacity style={{ marginRight: 10 }} onPress={sendLocation}>
            <Ionicons name="location-outline" size={26} color={PINK.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginRight: 10 }}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <Ionicons
              name={isRecording ? "stop-circle-outline" : "mic-outline"}
              size={26}
              color={isRecording ? "red" : PINK.primary}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#8898AA"
            value={input}
            onChangeText={setInput}
            onFocus={() => {
              const typingRef = ref(
                db,
                `ALL_CHATS/${finalChatId}/${currentUserId}istyping`
              );
              set(typingRef, true);
            }}
            onBlur={() => {
              const typingRef = ref(
                db,
                `ALL_CHATS/${finalChatId}/${currentUserId}istyping`
              );
              set(typingRef, false);
            }}
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 10 }} onPress={pickImage}>
            <Ionicons name="image-outline" size={26} color={PINK.primary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(31,44,52,0.8)",
    paddingVertical: 12,
    paddingHorizontal: 15,
    paddingTop: 50,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    marginLeft: 10,
    fontWeight: "600",
  },

  messageBubble: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
    maxWidth: "70%",
  },
  myBubble: { backgroundColor: PINK.primary, alignSelf: "flex-end" },
  theirBubble: { backgroundColor: "#1F2C34", alignSelf: "flex-start" },
  messageText: { color: "#EDEDED", fontSize: 16 },
  messageImage: { width: 200, height: 200, borderRadius: 10 },
  timeText: {
    color: "#B0B0B0",
    fontSize: 10,
    marginTop: 4,
    alignSelf: "flex-end",
  },

  locationContainer: {
    alignItems: "center",
    paddingVertical: 5,
  },
  locationText: {
    color: "#4285F4",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
    textDecorationLine: "underline",
  },
  coordsText: {
    color: "#EDEDED",
    fontSize: 11,
    marginTop: 2,
    opacity: 0.7,
  },

  voiceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#2E3A3F",
    backgroundColor: "rgba(31,44,52,0.9)",
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: "#0B141A",
    borderRadius: 20,
    paddingHorizontal: 15,
    color: "#EDEDED",
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: PINK.primary,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: "center",
  },
  sendText: { color: "#0B141A", fontWeight: "700" },
  typingText: {
    color: "#fff",
    fontStyle: "italic",
    marginLeft: 10,
    marginBottom: 5,
  },
});
