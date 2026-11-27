/**
 * Share a rendered view as an image: through the system share sheet, or
 * straight into one app (Instagram Stories, WhatsApp…) with one tap.
 *
 * The view is snapshotted with Skia and written to the cache directory as a
 * PNG. Nothing is uploaded by the app itself — where the image goes is the
 * user's choice.
 */
import type { RefObject } from 'react';
import { Linking, Platform, TurboModuleRegistry, type View } from 'react-native';
import { ImageFormat, makeImageFromView } from '@shopify/react-native-skia';
import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

type ShareLib = typeof import('react-native-share');
let shareLib: ShareLib | null | undefined;

/**
 * react-native-share, or null when this binary was built without it. Loaded
 * on first use and only once its native module is known to exist: importing
 * it eagerly throws at startup on any older build, which an over-the-air
 * update would reach. Without it, only the system share sheet is offered.
 */
function nativeShare(): ShareLib | null {
  if (shareLib !== undefined) return shareLib;
  try {
    shareLib = TurboModuleRegistry.get('RNShare') ? (require('react-native-share') as ShareLib) : null;
  } catch {
    shareLib = null;
  }
  return shareLib;
}

/** a view snapshotted to a PNG in the cache: its file and its bytes */
async function snapshot(viewRef: RefObject<View | null>, fileName: string): Promise<{ uri: string; base64: string } | null> {
  const image = await makeImageFromView(viewRef);
  if (!image) return null;
  const base64 = image.encodeToBase64(ImageFormat.PNG, 100);
  const file = new File(Paths.cache, `${fileName}.png`);
  file.write(base64, { encoding: 'base64' });
  return { uri: file.uri, base64 };
}

/**
 * Snapshot `viewRef` and open the share sheet. Resolves to false when sharing
 * is unavailable or the snapshot failed. The view must be mounted, visible and
 * `collapsable={false}`.
 */
export async function shareViewAsImage(viewRef: RefObject<View | null>, fileName: string): Promise<boolean> {
  try {
    if (!(await Sharing.isAvailableAsync())) return false;
    const shot = await snapshot(viewRef, fileName);
    if (!shot) return false;
    await Sharing.shareAsync(shot.uri, { mimeType: 'image/png', UTI: 'public.png' });
    return true;
  } catch {
    return false;
  }
}

/** an app the image can go straight into */
export type ShareTarget = 'instagramStories' | 'facebookStories' | 'whatsapp' | 'telegram';

interface TargetSpec {
  /** iOS: a URL scheme the app answers to (declared in app.json's react-native-share plugin) */
  scheme: string;
  /** Android: the app's package (declared there too) */
  androidPackage: string;
  /** Stories need the app's Meta app ID (`extra.metaAppId` in app.json) */
  needsMetaAppId: boolean;
  /**
   * iOS can hand the image straight to the app. Only Stories can: Telegram's
   * URL scheme carries text alone (react-native-share pastes the image's
   * base64 into `tg://msg_url?url=`, and Telegram opens with nothing to
   * send), and WhatsApp's route is an "Open in" menu that never settles
   * without a message. iOS lets no app pick another's chat for an image, so
   * those go through the system share sheet, with the image already in it.
   */
  iosDirect: boolean;
}

const TARGETS: Record<ShareTarget, TargetSpec> = {
  instagramStories: { scheme: 'instagram-stories://', androidPackage: 'com.instagram.android', needsMetaAppId: true, iosDirect: true },
  facebookStories: { scheme: 'facebook-stories://', androidPackage: 'com.facebook.katana', needsMetaAppId: true, iosDirect: true },
  whatsapp: { scheme: 'whatsapp://', androidPackage: 'com.whatsapp', needsMetaAppId: false, iosDirect: false },
  telegram: { scheme: 'tg://', androidPackage: 'org.telegram.messenger', needsMetaAppId: false, iosDirect: false },
};

/** the order the targets are offered in */
export const SHARE_TARGETS: readonly ShareTarget[] = ['instagramStories', 'facebookStories', 'whatsapp', 'telegram'];

const metaAppId = (): string => {
  const id: unknown = Constants.expoConfig?.extra?.metaAppId;
  return typeof id === 'string' ? id : '';
};

async function isInstalled(spec: TargetSpec, lib: ShareLib): Promise<boolean> {
  try {
    if (Platform.OS === 'android') return (await lib.default.isPackageInstalled(spec.androidPackage)).isInstalled;
    return await Linking.canOpenURL(spec.scheme);
  } catch {
    return false;
  }
}

/**
 * The targets this phone can take an image straight into: the app is
 * installed, and Stories only once the Meta app ID is configured.
 */
export async function availableShareTargets(): Promise<ShareTarget[]> {
  const lib = nativeShare();
  if (!lib) return [];
  const hasMetaId = metaAppId() !== '';
  const checks = await Promise.all(
    SHARE_TARGETS.map(async (t) => (TARGETS[t].needsMetaAppId && !hasMetaId ? false : isInstalled(TARGETS[t], lib))),
  );
  return SHARE_TARGETS.filter((_, i) => checks[i]);
}

export type ShareOutcome = 'shared' | 'cancelled' | 'failed';

/**
 * Snapshot `viewRef` and hand it straight to `target` — on iOS, for an app
 * that can't take it directly, through the share sheet (see `iosDirect`).
 */
export async function shareViewTo(target: ShareTarget, viewRef: RefObject<View | null>, fileName: string): Promise<ShareOutcome> {
  const lib = nativeShare();
  if (!lib) return 'failed';
  const { default: Share, Social } = lib;
  try {
    const shot = await snapshot(viewRef, fileName);
    if (!shot) return 'failed';
    if (Platform.OS === 'ios' && !TARGETS[target].iosDirect) {
      await Sharing.shareAsync(shot.uri, { mimeType: 'image/png', UTI: 'public.png' });
      return 'shared';
    }
    const dataUri = `data:image/png;base64,${shot.base64}`;
    switch (target) {
      case 'instagramStories':
        // the whole 9:16 card as the story's background, not a sticker on top
        await Share.shareSingle({ social: Social.InstagramStories, appId: metaAppId(), backgroundImage: dataUri });
        break;
      case 'facebookStories':
        await Share.shareSingle({ social: Social.FacebookStories, appId: metaAppId(), backgroundImage: Platform.OS === 'android' ? shot.uri : dataUri });
        break;
      case 'whatsapp':
        await Share.shareSingle({ social: Social.Whatsapp, url: dataUri, type: 'image/png', filename: fileName });
        break;
      case 'telegram':
        await Share.shareSingle({ social: Social.Telegram, url: dataUri, type: 'image/png', filename: fileName });
        break;
    }
    return 'shared';
  } catch (err) {
    // the library rejects when the user backs out of the target app
    const message = err instanceof Error ? err.message : String(err);
    return /did not share|cancel/i.test(message) ? 'cancelled' : 'failed';
  }
}
