export async function openInNewTab(load: () => Promise<{ url: string }>): Promise<void> {
  const tab = window.open("", "_blank");
  if (!tab) {
    const { url } = await load();
    window.location.href = url;
    return;
  }
  tab.opener = null;
  try {
    const { url } = await load();
    tab.location.href = url;
  } catch (error: unknown) {
    tab.close();
    throw error;
  }
}
