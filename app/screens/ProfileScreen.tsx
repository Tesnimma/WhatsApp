import * as ImagePicker from "expo-image-picker";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
} from "firebase/auth";
import { ref as dbRef, get, remove, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Image,
  ImageBackground,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PINK } from "../../constants/COLOR";
import { auth, db } from "../../firebaseConfig";

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    pseudo: "",
    phone: "",
    profileImage: "",
  });
  const [uploading, setUploading] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePwd, setShowDeletePwd] = useState(false);

  useEffect(() => {
    const userRef = dbRef(db, `users/${auth.currentUser.uid}`);
    get(userRef).then((snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setUserData({
          name: data.name || "",
          email: data.email || "",
          pseudo: data.pseudo || "",
          phone: data.phone || "",
          profileImage: data.profileImage || "",
        });
      }
    });
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Permission to access gallery is required!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0].uri) {
      uploadProfilePicture(result.assets[0].uri);
    }
  };

  const uploadProfilePicture = async (uri: string) => {
    try {
      setUploading(true);

      await update(dbRef(db, `users/${auth.currentUser.uid}`), {
        profileImage: uri,
      });

      setUserData((prev) => ({ ...prev, profileImage: uri }));
      Alert.alert("Success", "Profile image updated!");
    } catch (err) {
      console.error("Upload error", err);
      Alert.alert("Error", "Failed to update profile image.");
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await update(dbRef(db, `users/${auth.currentUser.uid}`), {
        isActive: false,
      });
      await signOut(auth);
      navigation.reset({ routes: [{ name: "LoginScreen" }] });
    } catch (error) {
      Alert.alert("Error", "Failed to logout. Please try again.");
    }
  };

  const handleEditProfile = async () => {
    try {
      await update(dbRef(db, `users/${auth.currentUser.uid}`), {
        name: userData.name,
        pseudo: userData.pseudo,
        phone: userData.phone,
      });
      Alert.alert("Success", "Profile updated successfully!");
      setIsEditModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Failed to update profile.");
    }
  };

  const handleDeleteProfile = () => setIsDeleteModalVisible(true);

  const confirmDeleteProfile = async () => {
    if (!deletePassword.trim()) {
      Alert.alert("Error", "Please enter your password");
      return;
    }
 
    try {
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        deletePassword
      );
      await reauthenticateWithCredential(auth.currentUser, credential);

      await remove(dbRef(db, `users/${auth.currentUser.uid}`));
      await auth.currentUser.delete();

      setIsDeleteModalVisible(false);
      setDeletePassword("");
      navigation.reset({ routes: [{ name: "LoginScreen" }] });
    } catch (error) {
      Alert.alert("Error", "Incorrect password or failed to delete account.");
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/bgwhatsapp.jpg")}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileContainer}>
            <TouchableOpacity onPress={pickImage} disabled={uploading}>
              {userData.profileImage ? (
                <Image
                  source={{ uri: userData.profileImage }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.uploadButton}>
                  <Text style={styles.uploadText}>Upload</Text>
                </View>
              )}
            </TouchableOpacity>

            {uploading && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color={PINK.primary} />
                <Text style={styles.uploadingText}>Uploading...</Text>
              </View>
            )}

            <Text style={styles.profileText}>Name: {userData.name}</Text>
            <Text style={styles.profileText}>Email: {userData.email}</Text>
            <Text style={styles.profileText}>Phone: {userData.phone}</Text>
            <Text style={styles.profileText}>Pseudo: {userData.pseudo}</Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.editButton, { backgroundColor: "#FFC107" }]}
                onPress={() => setIsEditModalVisible(true)}
              >
                <Text style={styles.buttonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteButton, { backgroundColor: "#E53935" }]}
                onPress={handleDeleteProfile}
              >
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.logoutButtonInline, { backgroundColor: "#388E3C" }]}
                onPress={handleLogout}
              >
                <Text style={styles.buttonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Modal visible={isEditModalVisible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Name"
                  value={userData.name}
                  onChangeText={(t) => setUserData({ ...userData, name: t })}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Phone"
                  value={userData.phone}
                  onChangeText={(t) => setUserData({ ...userData, phone: t })}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Pseudo"
                  value={userData.pseudo}
                  onChangeText={(t) => setUserData({ ...userData, pseudo: t })}
                />
                <View style={styles.modalButtonRow}>
                  <Button
                    title="Save"
                    color="#ff4d94"
                    onPress={handleEditProfile}
                  />
                  <Button
                    title="Cancel"
                    color="#9E9E9E"
                    onPress={() => setIsEditModalVisible(false)}
                  />
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={isDeleteModalVisible} animationType="fade" transparent>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Delete Profile</Text>
                <Text style={styles.warningText}>
                  Enter your password to confirm deletion:
                </Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Password"
                    value={deletePassword}
                    onChangeText={setDeletePassword}
                    secureTextEntry={!showDeletePwd}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.iconContainer}
                    onPress={() => setShowDeletePwd(!showDeletePwd)}
                  >
                    <MaterialCommunityIcons
                      name={showDeletePwd ? "eye" : "eye-off"}
                      size={24}
                      color="#666"
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalButtonRow}>
                  <Button
                    title="Delete"
                    color="#E53935"
                    onPress={confirmDeleteProfile}
                  />
                  <Button
                    title="Cancel"
                    color="#9E9E9E"
                    onPress={() => {
                      setIsDeleteModalVisible(false);
                      setDeletePassword("");
                    }}
                  />
                </View>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.2)" },
  safeArea: { flex: 1, alignItems: "center" },
  scrollContainer: { flexGrow: 1, alignItems: "center", paddingVertical: 30 },
  profileContainer: {
    width: "90%",
    padding: 24,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  profileImage: { width: 130, height: 130, borderRadius: 65, marginBottom: 16 },
  uploadButton: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: PINK.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  uploadText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  uploadingContainer: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  uploadingText: { color: PINK.primary, marginLeft: 8 },
  profileText: { fontSize: 16, marginBottom: 8, fontWeight: "500", width: "100%" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 16, gap: 8 },
  editButton: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  deleteButton: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  logoutButtonInline: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700" },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.4)" },
  modalContainer: { width: "85%", backgroundColor: "#fff", borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: "700", marginBottom: 16, textAlign: "center" },
  input: { width: "100%", borderWidth: 1, borderColor: "#ccc", borderRadius: 12, padding: 12, marginBottom: 12 },
  modalButtonRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  warningText: { fontSize: 14, color: "#E53935", textAlign: "center", marginBottom: 12 },
  passwordContainer: { flexDirection: "row", alignItems: "center", marginBottom: 12, position: "relative" },
  passwordInput: { flex: 1, paddingRight: 40 },
  iconContainer: { position: "absolute", right: 10, padding: 5 },
  icon: { marginBottom: 10},
});
