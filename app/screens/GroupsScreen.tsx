import { MaterialIcons } from "@expo/vector-icons";
import { off, onValue, push, ref, set } from "firebase/database";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PINK } from "../../constants/COLOR";
import { auth, db } from "../../firebaseConfig";

export default function GroupsScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorGroups, setErrorGroups] = useState(null);
  const [errorUsers, setErrorUsers] = useState(null);

  const currentUserID = auth.currentUser?.uid;

  useEffect(() => {
    if (!currentUserID) return;

    const groupsRef = ref(db, "groups");
    const usersRef = ref(db, "users");

    const unsubscribeGroups = onValue(
      groupsRef,
      (snapshot) => {
        const data = snapshot.val();
        setLoadingGroups(false);

        if (data) {
          const list = Object.entries(data)
            .filter(([_, group]) => group.members?.includes(currentUserID))
            .map(([id, info]) => ({ id, ...info }));

          setGroups(list);
          setErrorGroups(null);
        } else {
          setGroups([]);
        }
      },
      (error) => {
        setLoadingGroups(false);
        setErrorGroups(error.message);
      }
    );

    const unsubscribeUsers = onValue(
      usersRef,
      (snapshot) => {
        const data = snapshot.val();
        setLoadingUsers(false);

        if (data) {
          const list = Object.entries(data)
            .filter(([id]) => id !== currentUserID)
            .map(([id, info]) => ({ id, ...info }));

          setUsers(list);
          setErrorUsers(null);
        } else {
          setUsers([]);
        }
      },
      (error) => {
        setLoadingUsers(false);
        setErrorUsers(error.message);
      }
    );

    return () => {
      off(groupsRef);
      off(usersRef);
    };
  }, [currentUserID]);

  const toggleSelectUser = useCallback(
    (user) => {
      setSelectedUsers((prev) => {
        if (prev.find((u) => u.id === user.id)) {
          return prev.filter((u) => u.id !== user.id);
        } else {
          return [...prev, user];
        }
      });
    },
    []
  );

  const createGroup = useCallback(async () => {
    if (!groupName.trim()) {
      Alert.alert("Error", "Please enter a group name");
      return;
    }
    if (selectedUsers.length === 0) {
      Alert.alert("Error", "Select at least one member");
      return;
    }

    try {
      const groupMembers = [...selectedUsers.map((u) => u.id), currentUserID];
      const newGroupRef = push(ref(db, "groups"));

      await set(newGroupRef, {
        name: groupName,
        members: groupMembers,
        createdAt: new Date().toISOString(),
        createdBy: currentUserID,
        groupImage: "https://cdn-icons-png.flaticon.com/512/3233/3233501.png", 
      });

      setGroupName("");
      setSelectedUsers([]);
      setModalVisible(false);
      Alert.alert("Success", "Group created!");
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "Failed to create group");
    }
  }, [groupName, selectedUsers, currentUserID]);

  const renderGroup = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={styles.groupCard}
        onPress={() =>
          navigation.navigate("ChatScreen", {
            chatId: item.id,
            chatName: item.name,
            chatImage: item.groupImage, 
          })
        }
      >
        <View style={styles.groupInfo}>
          <Image
            source={{
              uri: item.groupImage || "https://cdn-icons-png.flaticon.com/512/3233/3233501.png", // Default group icon
            }}
            style={styles.groupIcon}
          />
          <Text style={styles.groupName}>{item.name}</Text>
        </View>
      </TouchableOpacity>
    ),
    [navigation]
  );

  if (loadingGroups || loadingUsers) {
  }
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Group Chats</Text>

      <FlatList
        data={groups}
        renderItem={renderGroup}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent} 
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <MaterialIcons name="group-add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create a new group</Text>
            
            <TextInput
              placeholder="Group Name"
              value={groupName}
              onChangeText={setGroupName}
              style={styles.input}
              placeholderTextColor={PINK.primary}
            />

            <Text style={styles.modalSubtitle}>Select members :</Text>

            <ScrollView style={{ marginTop: 10, maxHeight: 300 }}>
              {users.map((user) => (
                <TouchableOpacity
                  key={user.id}
                  style={[
                    styles.userCard,
                    selectedUsers.find((u) => u.id === user.id) &&
                      styles.selectedUser,
                  ]}
                  onPress={() => toggleSelectUser(user)}
                >
                  <View style={styles.userInfo}>
                    <Image
                      source={{
                        uri:
                          user.profileImage ||
                          "https://cdn-icons-png.flaticon.com/512/149/149071.png",
                      }}
                      style={styles.profileImage}
                    />
                    <Text style={styles.userName}>{user.name}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={[styles.fab, styles.confirmBtn]}
              onPress={createGroup}
            >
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
  container: { flex: 1, backgroundColor: PINK.light, paddingTop: 20 },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: PINK.dark,
    marginBottom: 15,
    marginTop: 50,
    textAlign: "center",
  },
  
  listContent: {
      paddingHorizontal: 10, 
      paddingBottom: 100, 
  },

  groupCard: {
    padding: 15,
    borderBottomWidth: 0, 
    backgroundColor: 'white', 
    borderRadius: 10,
    marginBottom: 10, 
    elevation: 3, 
    shadowColor: PINK.dark, 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  groupInfo: { flexDirection: "row", alignItems: "center" },
  
  groupIcon: { 
      width: 50, 
      height: 50, 
      borderRadius: 25,
      borderWidth: 2,
      borderColor: PINK.primary,
  },
  
  groupName: {
    marginLeft: 15,
    fontSize: 18,
    fontWeight: "bold",
    color: PINK.textDark,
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

  modalSubtitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "600",
    color: PINK.textDark,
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

  userCard: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: PINK.primary,
    borderRadius: 10,
    marginBottom: 5,
    backgroundColor: "#fff",
  },
  selectedUser: { backgroundColor: PINK.light },

  userInfo: { flexDirection: "row", alignItems: "center" },
  profileImage: { width: 45, height: 45, borderRadius: 22 },
  userName: { marginLeft: 10, fontSize: 16, color: PINK.textDark },

  confirmBtn: { bottom: -10, alignSelf: "center" },
  closeModal: { position: "absolute", top: 15, right: 15 },
});