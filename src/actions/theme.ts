'use server';

import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/actions/auth';
import {
  DEFAULT_THEME_SETTINGS,
  isValidHexColor,
  type ThemeSettingsData,
} from '@/lib/theme';

const getCachedThemeSettings = unstable_cache(
  async (): Promise<ThemeSettingsData> => {
    try {
      const settings = await prisma.siteSettings.findUnique({
        where: { id: 'default' },
      });

      if (!settings) {
        return DEFAULT_THEME_SETTINGS;
      }

      return {
        primaryColor: isValidHexColor(settings.primaryColor)
          ? settings.primaryColor
          : DEFAULT_THEME_SETTINGS.primaryColor,
        secondaryColor: isValidHexColor(settings.secondaryColor)
          ? settings.secondaryColor
          : DEFAULT_THEME_SETTINGS.secondaryColor,
        defaultMode: settings.defaultMode === 'light' ? 'light' : 'dark',
      };
    } catch {
      return DEFAULT_THEME_SETTINGS;
    }
  },
  ['site-theme-settings'],
  { tags: ['theme-settings'], revalidate: 3600 }
);

export async function getThemeSettings(): Promise<ThemeSettingsData> {
  return getCachedThemeSettings();
}

export async function updateThemeSettings(data: ThemeSettingsData) {
  const currentAdmin = await getCurrentAdmin();
  if (!currentAdmin) {
    return { success: false, error: 'Unauthorized.' };
  }

  if (!isValidHexColor(data.primaryColor) || !isValidHexColor(data.secondaryColor)) {
    return { success: false, error: 'Invalid hex color format. Use #RRGGBB.' };
  }

  const defaultMode = data.defaultMode === 'light' ? 'light' : 'dark';

  try {
    await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        defaultMode,
      },
      create: {
        id: 'default',
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        defaultMode,
      },
    });

    revalidateTag('theme-settings', 'max');
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Update theme settings error:', error);
    return { success: false, error: 'Failed to save theme settings.' };
  }
}

export async function resetThemeSettings() {
  return updateThemeSettings(DEFAULT_THEME_SETTINGS);
}
