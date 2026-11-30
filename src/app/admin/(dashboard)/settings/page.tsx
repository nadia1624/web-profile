import { getCurrentAdmin } from '@/actions/auth';
import { getThemeSettings } from '@/actions/theme';
import SettingsForm from '@/components/SettingsForm';
import ThemeSettingsForm from '@/components/ThemeSettingsForm';

export const revalidate = 0; // Fetch fresh data on every visit

export default async function AdminSettingsPage() {
  const [currentAdmin, themeSettings] = await Promise.all([
    getCurrentAdmin(),
    getThemeSettings(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold font-heading text-white">System Settings</h1>
        <p className="text-zinc-500 text-xs mt-1">
          Manage your administrator account, security password, and portfolio theme colors.
        </p>
      </div>

      <ThemeSettingsForm initialTheme={themeSettings} />

      <SettingsForm currentAdmin={currentAdmin as any} />
    </div>
  );
}
