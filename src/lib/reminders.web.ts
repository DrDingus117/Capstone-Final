// Web version: notifications are a phone feature, so this only reports that it is unavailable.
export const remindersSupported = false;

export async function scheduleReminder(_title: string, _body: string, _seconds: number): Promise<void> {
  throw new Error('Reminders work in the phone app.');
}
