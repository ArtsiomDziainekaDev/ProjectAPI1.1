import React, { useCallback } from 'react';
import { Alert, Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import haptics from '../utils/haptics';
import { colors } from '../theme/colors';
import type { TranslationKey } from '../i18n';

interface AvatarPickerProps {
  avatarUri: string | null;
  letter: string;
  t: (key: TranslationKey) => string;
  onChange: (uri: string | null) => void;
}

export function AvatarPicker({ avatarUri, letter, t, onChange }: AvatarPickerProps): React.JSX.Element {
  const pickFromLibrary = useCallback(async () => {
    await haptics.lightTap();

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('editProfile.permissionNeeded'), t('editProfile.permissionLibrary'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  }, [onChange, t]);

  const takePhoto = useCallback(async () => {
    await haptics.lightTap();

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('editProfile.permissionNeeded'), t('editProfile.permissionCamera'));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  }, [onChange, t]);

  const choosePhoto = useCallback(() => {
    if (Platform.OS === 'web') {
      void pickFromLibrary();
      return;
    }

    Alert.alert(t('editProfile.changePhoto'), t('editProfile.tapPhoto'), [
      { text: t('editProfile.takePhoto'), onPress: takePhoto },
      { text: t('editProfile.chooseFromLibrary'), onPress: pickFromLibrary },
      ...(avatarUri
        ? [{ text: t('editProfile.removePhoto'), style: 'destructive' as const, onPress: () => onChange(null) }]
        : []),
      { text: t('common.cancel'), style: 'cancel' as const },
    ]);
  }, [avatarUri, onChange, pickFromLibrary, t, takePhoto]);

  return (
    <View style={styles.avatarSection}>
      <TouchableOpacity style={styles.avatarContainer} onPress={choosePhoto} activeOpacity={0.8}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarLetter}>{letter}</Text>
          </View>
        )}
        <View style={styles.cameraOverlay}>
          <MaterialCommunityIcons name="camera" size={16} color="#fff" />
        </View>
      </TouchableOpacity>
      <Text style={styles.changePhotoText}>{t('editProfile.tapPhoto')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarContainer: { position: 'relative', marginBottom: 8 },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: 'rgba(233,30,140,0.4)',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(233,30,140,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(233,30,140,0.4)',
  },
  avatarLetter: { fontSize: 36, fontWeight: '700', color: '#fff' },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1a0533',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  changePhotoText: { fontSize: 13, color: colors.primary, fontWeight: '600' },
});
