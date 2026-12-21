import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FadeInScreen from '../components/FadeInScreen';
import haptics from '../utils/haptics';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { loadProfile, saveProfile, updateSettings } from '../store/slices/profileSlice';
import { useI18n } from '../i18n';
import { deleteProfileAvatar, persistProfileAvatar } from '../utils/profileAvatarStorage';
import { AvatarPicker } from '../profile/AvatarPicker';
import { ProfileFields } from '../profile/ProfileFields';

export default function EditProfileScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { settings, loaded } = useAppSelector((s) => s.profile);
  const { user } = useAppSelector((s) => s.auth);

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [avatarUri, setAvatarUri] = useState<string | null>(settings.avatarUri);
  const [isSaving, setIsSaving] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!loaded) dispatch(loadProfile());
  }, [dispatch, loaded]);

  useEffect(() => {
    if (loaded) {
      setDisplayName(settings.displayName);
      setAvatarUri(settings.avatarUri);
    }
  }, [loaded, settings.displayName, settings.avatarUri]);

  const handleSave = useCallback(async () => {
    const trimmedName = displayName.trim();
    if (displayName.length > 0 && trimmedName.length === 0) {
      Alert.alert(t('common.error'), t('editProfile.enterName'));
      return;
    }

    setIsSaving(true);

    let persistedAvatarUri: string | null = null;

    try {
      persistedAvatarUri = await persistProfileAvatar(avatarUri);
      const nextSettings = {
        ...settings,
        displayName: trimmedName,
        avatarUri: persistedAvatarUri,
      };

      await dispatch(saveProfile(nextSettings)).unwrap();
      dispatch(updateSettings({ displayName: trimmedName, avatarUri: persistedAvatarUri }));
      if (persistedAvatarUri !== settings.avatarUri) {
        await deleteProfileAvatar(settings.avatarUri);
      }
      setAvatarUri(persistedAvatarUri);

      await haptics.success();
      Alert.alert(t('common.success'), t('editProfile.saved'), [
        { text: t('common.ok'), onPress: () => router.back() },
      ]);
    } catch {
      if (persistedAvatarUri && persistedAvatarUri !== avatarUri && persistedAvatarUri !== settings.avatarUri) {
        await deleteProfileAvatar(persistedAvatarUri);
      }
      await haptics.error();
      Alert.alert(t('common.error'), t('errors.profile.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, displayName, avatarUri, settings, t]);

  const hasChanges =
    displayName.trim() !== settings.displayName || avatarUri !== settings.avatarUri;

  const pressIn = () => {
    Animated.spring(buttonScale, { toValue: 0.97, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };

  const pressOut = () => {
    Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };

  const email = user?.email ?? '';
  const avatarLetter = (displayName.trim() || email).charAt(0).toUpperCase() || '?';
  const roleLabel = user?.role ? user.role.replace('ROLE_', '') : t('editProfile.defaultRole');

  return (
    <FadeInScreen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              void haptics.lightTap();
              router.back();
            }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>{t('editProfile.title')}</Text>
            <Text style={styles.headerSubtitle}>{t('editProfile.subtitle')}</Text>
          </View>
        </View>

        <AvatarPicker avatarUri={avatarUri} letter={avatarLetter} t={t} onChange={setAvatarUri} />
        <ProfileFields
          displayName={displayName}
          email={email}
          roleLabel={roleLabel}
          t={t}
          onDisplayNameChange={setDisplayName}
        />

        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[styles.saveButton, (!hasChanges || isSaving) && styles.saveButtonDisabled]}
            onPress={handleSave}
            onPressIn={pressIn}
            onPressOut={pressOut}
            disabled={!hasChanges || isSaving}
            activeOpacity={0.9}
          >
            <MaterialCommunityIcons name="content-save" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.saveButtonText}>
              {isSaving ? t('editProfile.saving') : t('editProfile.save')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </FadeInScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: 60 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.xl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  headerSubtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
