import { MaterialIcons } from "@expo/vector-icons";
import { remove, off, onValue, push, ref, set } from "firebase/database";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { PINK } from "../../constants/COLOR";
import { auth, db } from "../../firebaseConfig";

export default function UsersListScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const usersRef = ref(db, "users");

    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data)
          .filter(([id]) => id !== currentUser.uid)
          .map(([id, user]) => ({ id, ...user }));
        setUsers(list);
      } else {
        setUsers([]);
      }
    });

    return () => off(usersRef);
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search)
  );

  const handleChatPress = useCallback(
    (user) => {
      const chatId = [currentUser.uid, user.id].sort().join("_");

      navigation.navigate("ChatScreen", {
        currentId: currentUser.uid,
        secondId: user.id,
        user,
      });
    },
    [navigation]
  );

  const addContact = async () => {
    if (!contactName.trim() || !phone.trim()) {
      alert("Please enter both name and phone number");
      return;
    }

    try {
      const newContactRef = push(ref(db, "users"));

      await set(newContactRef, {
        name: contactName,
        phone,
        createdBy: currentUser.uid,
        createdAt: new Date().toISOString(),
      });

      setContactName("");
      setPhone("");
      setModalVisible(false);
    } catch (error) {
      console.log(error);
      alert("Error saving contact");
    }
  };

  const deleteContact = (userId) => {
    Alert.alert(
      "Delete contact",
      "Are you sure you want to delete this contact?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await remove(ref(db, `users/${userId}`));
            } catch (err) {
              console.log(err);
              alert("Failed to delete contact");
            }
          },
        },
      ]
    );
  };

  const renderUser = ({ item }) => {
    const renderRightActions = () => (
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteContact(item.id)}
      >
        <MaterialIcons name="delete" size={28} color="#fff" />
      </TouchableOpacity>
    );

    return (
      <Swipeable renderRightActions={renderRightActions}>
        <View style={styles.userItem}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{item.name?.[0] ?? "?"}</Text>
          </View>

          <View>
            <Text style={styles.userText}>{item.name}</Text>
            <Text style={styles.phoneText}>{item.phone}</Text>
          </View>

          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => handleChatPress(item)}
          >
            <Text style={styles.chatButtonText}>💬</Text>
          </TouchableOpacity>
        </View>
      </Swipeable>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Contacts</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search contact..."
        placeholderTextColor="#999"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        ListEmptyComponent={
          <Text style={styles.empty}>No contacts found</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <MaterialIcons name="person-add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add New Contact</Text>

            <TextInput
              placeholder="Contact Name"
              placeholderTextColor={PINK.primary}
              value={contactName}
              onChangeText={setContactName}
              style={styles.input}
            />

            <TextInput
              placeholder="Phone Number"
              placeholderTextColor={PINK.primary}
              keyboardType="numeric"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
            />

            <TouchableOpacity style={styles.confirmBtn} onPress={addContact}>
              <MaterialIcons name="check" size={28} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeModal}
            >
              <MaterialIcons name="close" size={28} color={PINK.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PINK.light,
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: PINK.dark,
    marginBottom: 15,
    marginTop: 50,
    textAlign: "center",
  },

  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: PINK.primary,
    color: PINK.textDark,
  },

  userItem: {
    flexDirection: "row",
    backgroundColor: PINK.light,
    padding: 10,
    alignItems: "center",
    borderBottomColor: "#a99e9e6c",
    borderBottomWidth: 1,
  },

  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: PINK.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },

  userText: {
    fontSize: 18,
    fontWeight: "600",
    color: PINK.textDark,
  },

  phoneText: {
    fontSize: 14,
    color: PINK.textDark,
    opacity: 0.7,
  },

  chatButton: {
    backgroundColor: PINK.primary,
    padding: 10,
    borderRadius: 50,
    marginLeft: "auto",
  },

  chatButtonText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  deleteBtn: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
  },

  empty: {
    textAlign: "center",
    marginTop: 50,
    color: PINK.textDark,
    fontSize: 16,
  },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    backgroundColor: PINK.primary,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "90%",
    backgroundColor: PINK.light,
    borderRadius: 15,
    padding: 20,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: PINK.dark,
    marginBottom: 15,
    textAlign: "center",
  },

  input: {
    borderWidth: 1,
    borderColor: PINK.primary,
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    backgroundColor: "#fff",
    color: PINK.textDark,
  },

  confirmBtn: {
    marginTop: 15,
    backgroundColor: PINK.primary,
    padding: 12,
    alignSelf: "center",
    borderRadius: 30,
  },

  closeModal: {
    position: "absolute",
    top: 15,
    right: 15,
  },
});
