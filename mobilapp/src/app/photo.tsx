import { useState } from "react";
import { View, Button, Image, Text, StyleSheet, Alert } from "react-native";
import * as ImagePicker from 'expo-image-picker';

export default function Photo() {
    const [imageUri, setImageUri] = useState<string | null>(null);

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Camera permission is required to take a photo.');
            return;
        }

        try {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });

            if (!result.canceled && result.assets?.length) {
                setImageUri(result.assets[0].uri);
            }
        } catch {
            Alert.alert('Error', 'The photo could not be taken.');
        }
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Media library permission is required to pick an image.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled && result.assets?.length) {
            setImageUri(result.assets[0].uri);
        }
    };

    return (
        <View style={styles.container}>
            <Button title="Kamera" onPress={takePhoto} />
            <Button title="Kép választása" onPress={pickImage} />
            <Text style={{ fontSize: 16, marginVertical: 10 }}>Készített fénykép:</Text>
            {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
            <Button title="Feltöltés" disabled={!imageUri} onPress={() => Alert.alert('Feltöltés', 'A kép feltöltése folyamatban van...')} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    image: {
        width: 300,
        height: 225,
        resizeMode: 'contain',
    },
});