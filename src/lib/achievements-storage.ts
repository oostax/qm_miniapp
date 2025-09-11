// Компактная система хранения достижений в заметках пользователя

import { ACHIEVEMENTS } from './achievements-system';

// Создаем карту ID достижений к индексам для битовой маски
const ACHIEVEMENT_INDEX_MAP = new Map<string, number>();
const ACHIEVEMENT_ID_MAP = new Map<number, string>();

// Инициализируем карты
ACHIEVEMENTS.forEach((achievement, index) => {
    ACHIEVEMENT_INDEX_MAP.set(achievement.id, index);
    ACHIEVEMENT_ID_MAP.set(index, achievement.id);
});

export interface CompactAchievementData {
    claimed: Set<string>;
    xpEarned: Record<string, number>;
    totalXP: number;
}

export class AchievementStorage {

    /**
     * Кодирует данные о достижениях в компактную строку
     * Формат: "ACH:битовая_маска:xp_данные"
     * Пример: "ACH:1F:a100,b200,c50"
     */
    static encode(data: CompactAchievementData): string {
        // 1. Создаем битовую маску для полученных достижений
        let bitMask = 0; // Обычное число для поддержки до 32 достижений

        data.claimed.forEach(achievementId => {
            const index = ACHIEVEMENT_INDEX_MAP.get(achievementId);
            if (index !== undefined && index < 32) { // Ограничиваем 32 достижениями
                bitMask |= (1 << index);
            }
        });

        // 2. Кодируем XP данные в компактном формате
        const xpEntries = Object.entries(data.xpEarned)
            .filter(([_, xp]) => xp > 0)
            .map(([id, xp]) => {
                // Используем короткие коды для популярных достижений
                const shortId = this.getShortId(id);
                return `${shortId}${xp}`;
            })
            .join(',');

        // 3. Формируем финальную строку
        const maskHex = bitMask.toString(16).toUpperCase();
        return `ACH:${maskHex}:${xpEntries}`;
    }

    /**
     * Декодирует компактную строку в данные о достижениях
     */
    static decode(encodedData: string): CompactAchievementData {
        const result: CompactAchievementData = {
            claimed: new Set(),
            xpEarned: {},
            totalXP: 0
        };

        if (!encodedData || !encodedData.startsWith('ACH:')) {
            // Обратная совместимость со старым форматом
            return this.decodeLegacyFormat(encodedData);
        }

        try {
            const parts = encodedData.split(':');
            if (parts.length !== 3) return result;

            const [, maskHex, xpData] = parts;

            // 1. Декодируем битовую маску
            const bitMask = parseInt(maskHex, 16);

            for (let i = 0; i < Math.min(ACHIEVEMENTS.length, 32); i++) {
                if ((bitMask & (1 << i)) !== 0) {
                    const achievementId = ACHIEVEMENT_ID_MAP.get(i);
                    if (achievementId) {
                        result.claimed.add(achievementId);
                    }
                }
            }

            // 2. Декодируем XP данные
            if (xpData) {
                const xpEntries = xpData.split(',');
                for (const entry of xpEntries) {
                    const match = entry.match(/^([a-z]+)(\d+)$/);
                    if (match) {
                        const [, shortId, xpStr] = match;
                        const fullId = this.getFullId(shortId);
                        const xp = parseInt(xpStr);

                        if (fullId && xp > 0) {
                            result.xpEarned[fullId] = xp;
                            result.totalXP += xp;
                        }
                    }
                }
            }

        } catch (error) {
            console.error('Error decoding achievement data:', error);
        }

        return result;
    }

    /**
     * Добавляет новое достижение к существующим данным
     */
    static addAchievement(
        existingData: string,
        achievementId: string,
        xpEarned: number
    ): string {
        const decoded = this.decode(existingData);

        decoded.claimed.add(achievementId);
        if (xpEarned > 0) {
            decoded.xpEarned[achievementId] = xpEarned;
            decoded.totalXP += xpEarned;
        }

        return this.encode(decoded);
    }

    /**
     * Проверяет, получено ли достижение
     */
    static hasAchievement(encodedData: string, achievementId: string): boolean {
        const decoded = this.decode(encodedData);
        return decoded.claimed.has(achievementId);
    }

    /**
     * Получает общий XP из достижений
     */
    static getTotalXP(encodedData: string): number {
        const decoded = this.decode(encodedData);
        return decoded.totalXP;
    }

    // Короткие коды для популярных достижений (экономия места)
    private static getShortId(fullId: string): string {
        const shortCodes: Record<string, string> = {
            'first_week': 'fw',
            'monthly_user': 'mu',
            'quarterly_loyalty': 'ql',
            'annual_legend': 'al',
            'two_year_veteran': 'tv',
            'daily_user': 'du',
            'power_user': 'pu',
            'night_owl': 'no',
            'marathon_session': 'ms',
            'first_gigabyte': 'fg',
            'data_enthusiast': 'de',
            'bandwidth_master': 'bm',
            'data_legend': 'dl',
            'xp_collector': 'xc',
            'xp_master': 'xm',
            'first_feedback': 'ff',
            'helpful_reviewer': 'hr',
            'community_helper': 'ch',
            'newmeta_subscriber': 'ns',
            'early_adopter': 'ea',
            'beta_tester': 'bt',
            'perfect_month': 'pm',
            'milestone_hunter': 'mh',
            'active_user_rank': 'au',
            'techno_guru_rank': 'tg',
            'insider_rank': 'ir',
            'legend_rank': 'lr'
        };

        return shortCodes[fullId] || fullId.substring(0, 2);
    }

    private static getFullId(shortId: string): string | null {
        const fullCodes: Record<string, string> = {
            'fw': 'first_week',
            'mu': 'monthly_user',
            'ql': 'quarterly_loyalty',
            'al': 'annual_legend',
            'tv': 'two_year_veteran',
            'du': 'daily_user',
            'pu': 'power_user',
            'no': 'night_owl',
            'ms': 'marathon_session',
            'fg': 'first_gigabyte',
            'de': 'data_enthusiast',
            'bm': 'bandwidth_master',
            'dl': 'data_legend',
            'xc': 'xp_collector',
            'xm': 'xp_master',
            'ff': 'first_feedback',
            'hr': 'helpful_reviewer',
            'ch': 'community_helper',
            'ns': 'newmeta_subscriber',
            'ea': 'early_adopter',
            'bt': 'beta_tester',
            'pm': 'perfect_month',
            'mh': 'milestone_hunter',
            'au': 'active_user_rank',
            'tg': 'techno_guru_rank',
            'ir': 'insider_rank',
            'lr': 'legend_rank'
        };

        return fullCodes[shortId] || null;
    }

    /**
     * Обратная совместимость со старым форматом
     */
    private static decodeLegacyFormat(legacyData: string): CompactAchievementData {
        const result: CompactAchievementData = {
            claimed: new Set(),
            xpEarned: {},
            totalXP: 0
        };

        if (!legacyData) return result;

        // Парсим старый формат: "claimed_id:timestamp:xp_amount, ..."
        const entries = legacyData.split(',').map(s => s.trim());

        for (const entry of entries) {
            if (entry.startsWith('claimed_')) {
                const parts = entry.split(':');
                const achievementId = parts[0].replace('claimed_', '');

                result.claimed.add(achievementId);

                // Ищем XP в записи
                const xpPart = parts.find(p => p.startsWith('xp_'));
                if (xpPart) {
                    const xp = parseInt(xpPart.replace('xp_', ''));
                    if (xp > 0) {
                        result.xpEarned[achievementId] = xp;
                        result.totalXP += xp;
                    }
                } else {
                    // Старые записи без XP - используем 100 XP по умолчанию
                    result.xpEarned[achievementId] = 100;
                    result.totalXP += 100;
                }
            }
        }

        return result;
    }
}

// Пример использования:
// Старый формат: "claimed_first_week:2025-01-01:xp_100, claimed_monthly_user:2025-01-02:xp_300"
// Новый формат: "ACH:3:fw100,mu300" (экономия ~70% места)