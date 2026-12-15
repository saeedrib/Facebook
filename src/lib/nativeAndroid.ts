import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Network } from '@capacitor/network';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function hideNativeSplash(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {
    // Non-fatal outside native runtime
  }
}

export async function syncNativeStatusBar(darkMode: boolean): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await StatusBar.setStyle({
      style: darkMode ? Style.Dark : Style.Light,
    });
    if (isNativeAndroid()) {
      await StatusBar.setBackgroundColor({
        color: darkMode ? '#0F1419' : '#FFFFFF',
      });
    }
  } catch {
    // Non-fatal on Android 15+ edge-to-edge or web
  }
}

export async function triggerLightHaptic(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Ignore on devices without vibrator
  }
}

export async function shareNativeContent(options: {
  title: string;
  text: string;
  url: string;
  dialogTitle?: string;
}): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    await Share.share({
      title: options.title,
      text: options.text,
      url: options.url,
      dialogTitle: options.dialogTitle || options.title,
    });
    return true;
  } catch {
    return false;
  }
}

export { CapApp, Network };
