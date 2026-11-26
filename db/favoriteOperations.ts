import { normalizeUrl } from '@/utils/url';
import { historyDb, type ClosedTab, type FavoriteTab } from './database';

/** 收藏主键：归一化 URL，保证同一页面的不同写法只算一条 */
export function favoriteKey(url: string): string {
  return normalizeUrl(url);
}

/**
 * 获取所有收藏的网址，最近收藏的在前
 */
export async function getFavoriteTabs(): Promise<FavoriteTab[]> {
  return historyDb.favoriteTabs.orderBy('favoritedAt').reverse().toArray();
}

/**
 * 收藏一个标签页
 * @param tab 标签页（url + title）
 * @returns 是否写入成功
 */
export async function addFavoriteTab(tab: ClosedTab): Promise<boolean> {
  const key = favoriteKey(tab.url);
  if (!key) return false;

  try {
    const existing = await historyDb.favoriteTabs.get(key);
    if (existing) return true;

    await historyDb.favoriteTabs.put({
      key,
      url: tab.url,
      title: tab.title,
      favoritedAt: Date.now(),
    });
    return true;
  } catch (error) {
    console.error('Error adding favorite tab:', error);
    return false;
  }
}

/**
 * 取消收藏某个网址
 * @param url 标签页 URL（任意写法，内部归一化）
 */
export async function removeFavoriteTab(url: string): Promise<boolean> {
  const key = favoriteKey(url);
  if (!key) return false;

  try {
    await historyDb.favoriteTabs.delete(key);
    return true;
  } catch (error) {
    console.error('Error removing favorite tab:', error);
    return false;
  }
}

/**
 * 清空所有收藏
 */
export async function clearFavoriteTabs(): Promise<void> {
  await historyDb.favoriteTabs.clear();
}

/**
 * 读取单条收藏（撤销「取消收藏」前先抓现场）
 */
export async function getFavoriteTab(url: string): Promise<FavoriteTab | undefined> {
  const key = favoriteKey(url);
  if (!key) return undefined;
  return historyDb.favoriteTabs.get(key);
}

/**
 * 把一条收藏原样写回（保留原 favoritedAt，不重置排序）
 */
export async function restoreFavoriteTab(favorite: FavoriteTab): Promise<void> {
  await historyDb.favoriteTabs.put(favorite);
}

/**
 * 把一批收藏原样写回（逆转「清空收藏」）
 */
export async function restoreFavoriteTabs(favorites: FavoriteTab[]): Promise<void> {
  if (!favorites.length) return;
  await historyDb.favoriteTabs.bulkPut(favorites);
}

/**
 * 切换某个标签页的收藏状态
 * @returns 切换后的状态，null 表示操作失败
 */
export async function toggleFavoriteTab(tab: ClosedTab): Promise<boolean | null> {
  const key = favoriteKey(tab.url);
  if (!key) return null;

  try {
    const existing = await historyDb.favoriteTabs.get(key);
    if (existing) {
      await historyDb.favoriteTabs.delete(key);
      return false;
    }
    return (await addFavoriteTab(tab)) ? true : null;
  } catch (error) {
    console.error('Error toggling favorite tab:', error);
    return null;
  }
}
