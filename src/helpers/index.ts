import { Timestamp } from "firebase/firestore";

export const formatMessengerDate = (
    timestamp: Timestamp,
    lastMessageDate?: Timestamp | null
): string => {
    if (!timestamp) return ''
    const date = timestamp.toDate();
    const now = new Date();
    const lastDate = lastMessageDate ? lastMessageDate.toDate() : null;

    if (lastDate && Math.abs(date.getTime() - lastDate.getTime()) < 60000) {
        return '';
    }

    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const formatTime = (date: Date): string => {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const hours12 = hours % 12 || 12;
        return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    };

    if (isToday) {
        return formatTime(date);
    }

    if (isYesterday) {
        return `Yesterday at ${formatTime(date)}`;
    }

    if (date.getFullYear() === now.getFullYear()) {
        const month = date.toLocaleString('default', { month: 'short' });
        const day = date.getDate();
        return `${month} ${day} at ${formatTime(date)}`;
    }

    const month = date.toLocaleString('default', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year} at ${formatTime(date)}`;
};