import { Linking, Platform } from 'react-native';

export const APP_VERSION = '1.0.0';
export const GITHUB_OWNER = 'poxawong';
export const GITHUB_REPO = 'count-us-down';

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseNotes?: string;
  downloadUrl: string;
  releaseUrl: string;
}

function parseVersionParts(raw: string): number[] {
  const cleaned = raw.trim().replace(/^v/i, '').split('-')[0];
  return cleaned.split('.').map((n) => parseInt(n, 10) || 0);
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseVersionParts(latest);
  const b = parseVersionParts(current);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i += 1) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    if (va > vb) return true;
    if (va < vb) return false;
  }
  return false;
}

export async function checkGithubUpdate(): Promise<UpdateCheckResult> {
  const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
  const res = await fetch(apiUrl, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'CountUsDown-App',
    },
  });

  if (res.status === 404) {
    return {
      hasUpdate: false,
      currentVersion: APP_VERSION,
      latestVersion: APP_VERSION,
      downloadUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`,
      releaseUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`,
    };
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    tag_name?: string;
    body?: string;
    html_url?: string;
    assets?: { name?: string; browser_download_url?: string }[];
  };

  const latestTag = data.tag_name || APP_VERSION;
  const latestVersion = latestTag.replace(/^v/i, '');
  const releaseUrl =
    data.html_url || `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

  let downloadUrl = releaseUrl;
  if (Array.isArray(data.assets)) {
    const apkAsset = data.assets.find((a) =>
      a.name?.toLowerCase().endsWith('.apk')
    );
    const ipaAsset = data.assets.find((a) =>
      a.name?.toLowerCase().endsWith('.ipa')
    );
    if (Platform.OS === 'android' && apkAsset?.browser_download_url) {
      downloadUrl = apkAsset.browser_download_url;
    } else if (Platform.OS === 'ios' && ipaAsset?.browser_download_url) {
      downloadUrl = ipaAsset.browser_download_url;
    } else if (apkAsset?.browser_download_url) {
      downloadUrl = apkAsset.browser_download_url;
    }
  }

  return {
    hasUpdate: isNewerVersion(latestVersion, APP_VERSION),
    currentVersion: APP_VERSION,
    latestVersion,
    releaseNotes: data.body?.trim() || undefined,
    downloadUrl,
    releaseUrl,
  };
}

export async function openUpdateDownload(url: string): Promise<void> {
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
}
