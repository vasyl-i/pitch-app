import { Image, ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/shared/ui';
import { palette, radii, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

const UNLOCK_BG = require('../../../../assets/background-unlock.png');
const UNLOCK_CAT = require('../../../../assets/unlock-cat.png');

/** the library's Premium pitch for free users: the lime banner with Unlock */
export function LibraryPremiumBanner({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <ImageBackground source={UNLOCK_BG} style={styles.banner} imageStyle={styles.bannerImage}>
        <Image source={UNLOCK_CAT} style={styles.cat} resizeMode="contain" />
        <View style={styles.text}>
          <AppText variant="label" weight="medium" color={palette.ink} numberOfLines={1}>
            {/* rules-ok: the product's name, never translated */}
            PitchGym Premium
          </AppText>
          <AppText variant="caption" color={palette.inkMuted} numberOfLines={1}>
            {t('exercises.premium.subtitle')}
          </AppText>
        </View>
        <View style={styles.unlock}>
          <AppText variant="small" weight="medium" color={palette.white}>
            {t('exercises.premium.unlock')}
          </AppText>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  banner: { flexDirection: 'row', alignItems: 'center', height: 64, overflow: 'hidden', borderRadius: 10 },
  bannerImage: { borderRadius: 10 },
  cat: { width: 56, height: 56, marginLeft: spacing.md, alignSelf: 'flex-end', marginBottom: -spacing.xs },
  text: { flex: 1, marginLeft: spacing.md, gap: 2 },
  unlock: { marginRight: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: palette.black },
});
