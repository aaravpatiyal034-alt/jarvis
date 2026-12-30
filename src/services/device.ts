import * as Battery from 'expo-battery';
import * as Device from 'expo-device';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

export interface BatterySummary {
  percent: number | null;
  stateLabel: string;
  lowPower: boolean | null;
}

export interface DeviceSummary {
  manufacturer: string;
  model: string;
  osName: string;
  osVersion: string;
  memoryGb: string;
  isPhysicalDevice: boolean;
}

function mapBatteryState(state: Battery.BatteryState): string {
  switch (state) {
    case Battery.BatteryState.CHARGING:
      return 'Charging';
    case Battery.BatteryState.FULL:
      return 'Fully charged';
    case Battery.BatteryState.UNPLUGGED:
      return 'On battery';
    default:
      return 'Unknown';
  }
}

export async function getBatterySummary(): Promise<BatterySummary> {
  try {
    const [level, state, lowPower] = await Promise.all([
      Battery.getBatteryLevelAsync(),
      Battery.getBatteryStateAsync(),
      Battery.isLowPowerModeEnabledAsync(),
    ]);

    const percent = level >= 0 ? Math.round(level * 100) : null;
    return {
      percent,
      stateLabel: mapBatteryState(state),
      lowPower,
    };
  } catch {
    return {
      percent: null,
      stateLabel: 'Unavailable',
      lowPower: null,
    };
  }
}

export function getDeviceSummary(): DeviceSummary {
  const memoryGb =
    typeof Device.totalMemory === 'number' && Device.totalMemory > 0
      ? `${(Device.totalMemory / (1024 * 1024 * 1024)).toFixed(1)} GB`
      : 'Unknown';

  return {
    manufacturer: Device.manufacturer ?? 'Android Device',
    model: Device.modelName ?? 'Smartphone',
    osName: Device.osName ?? (Platform.OS === 'android' ? 'Android' : 'iOS'),
    osVersion: Device.osVersion ?? 'Unknown',
    memoryGb,
    isPhysicalDevice: Device.isDevice,
  };
}

export async function openSafeUrl(url: string): Promise<boolean> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function openAndroidSettings(): Promise<boolean> {
  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}
