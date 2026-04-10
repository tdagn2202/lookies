import { addDays, formatDateKey } from '@/features/mood-locket/date';
import { PRESET_MOODS, type CreateMoodEntryInput, type MoodEntry, type MoodLabel } from '@/features/mood-locket/types';

const palette = [
  ['#6388FF', '#84D8FF'],
  ['#FF7F98', '#FFC28F'],
  ['#7AE39C', '#A6F0DC'],
  ['#C790FF', '#6DE1FF'],
  ['#FFC46B', '#FF8E8E'],
] as const;

const moods: Array<{ mood: MoodLabel; note: string; emoji: string }> = [
  { mood: 'Bình yên', note: 'Mình chậm lại một chút và thở đều hơn.', emoji: '☁️' },
  { mood: 'Rạng rỡ', note: 'Có một khoảnh khắc khiến mình muốn lưu lại ngay.', emoji: '✨' },
  { mood: 'Suy tư', note: 'Hôm nay có nhiều điều để nghĩ về bản thân.', emoji: '🌙' },
  { mood: 'Mệt nhẹ', note: 'Mình hơi cạn pin, nhưng vẫn muốn giữ lại dấu vết hôm nay.', emoji: '🫧' },
  { mood: 'Tò mò', note: 'Một ngày nhiều khám phá nhỏ, không quá ồn ào.', emoji: '🌿' },
];

export { PRESET_MOODS };

function createLocketArt({ title, subtitle, emoji, colors }: {
  title: string;
  subtitle: string;
  emoji: string;
  colors: readonly [string, string];
}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colors[0]}" />
          <stop offset="100%" stop-color="${colors[1]}" />
        </linearGradient>
      </defs>
      <rect width="240" height="300" rx="36" fill="url(#bg)" />
      <circle cx="190" cy="54" r="22" fill="rgba(255,255,255,0.18)" />
      <circle cx="52" cy="252" r="34" fill="rgba(255,255,255,0.12)" />
      <text x="32" y="78" font-size="42">${emoji}</text>
      <text x="30" y="150" fill="white" font-size="30" font-family="Arial, sans-serif" font-weight="700">${title}</text>
      <text x="30" y="194" fill="rgba(255,255,255,0.88)" font-size="18" font-family="Arial, sans-serif">${subtitle}</text>
      <text x="30" y="248" fill="rgba(255,255,255,0.72)" font-size="14" font-family="Arial, sans-serif">Moodies Locket</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildSeedEntries() {
  const today = new Date();
  const anchors = [-12, -9, -5, -5, -1, 0, 0, 3, 7];

  return anchors.map((offset, index): MoodEntry => {
    const moodConfig = moods[index % moods.length];
    const colors = palette[index % palette.length];
    const date = addDays(today, offset);

    return {
      id: `seed-${index}`,
      date: formatDateKey(date),
      imageUri: createLocketArt({
        title: moodConfig.mood,
        subtitle: `${date.getDate()} / ${date.getMonth() + 1}`,
        emoji: moodConfig.emoji,
        colors,
      }),
      mood: moodConfig.mood,
      note: moodConfig.note,
      createdAt: new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        8 + index,
        12
      ).toISOString(),
    };
  });
}

export function createCapturedEntry({ imageUri, mood, note }: CreateMoodEntryInput): MoodEntry {
  const now = new Date();

  return {
    id: `entry-${now.getTime()}`,
    date: formatDateKey(now),
    imageUri,
    mood,
    note,
    createdAt: now.toISOString(),
  };
}
