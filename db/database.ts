import { Dexie, type Table } from 'dexie';

export const MAX_HISTORY_SESSIONS = 50;

export interface ClosedTab {
  url: string;
  title: string;
}

export interface HistorySession {
  tabs: ClosedTab[];
  closedAt: number;
  /** 用户起的备注名 */
  title?: string;
  id?: number;
}

/** 收藏的单个网址（与历史会话相互独立，删会话不会删收藏） */
export interface FavoriteTab {
  /** 归一化后的 URL，作主键，保证同一页面只收藏一次 */
  key: string;
  url: string;
  title: string;
  favoritedAt: number;
}

/**
 * 已关闭标签页数据库
 * sessions 存历史会话，favoriteTabs 存逐个网址的收藏
 */
class ClosedTabsDb extends Dexie {
  sessions!: Table<HistorySession, number>;
  favoriteTabs!: Table<FavoriteTab, string>;

  constructor() {
    super('closedTabsDb');

    // 版本 3：双表设计（sessions + favorites）
    this.version(3).stores({
      sessions: '++id, closedAt',
      favorites: '++id, closedAt',
    });

    // 版本 4：收藏从「整组会话」改为「单个网址」，旧的 favorites 表丢弃
    this.version(4).stores({
      sessions: '++id, closedAt',
      favorites: null,
      favoriteTabs: 'key, favoritedAt',
    });
  }
}

export const historyDb = new ClosedTabsDb();
