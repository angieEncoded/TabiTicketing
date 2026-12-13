// Days are "2026-12-14" strings and times "09:30", the same as the server stores them

export const toDay = date =>
    [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

// built from the parts, so the day can't slip across a time zone
export const toDate = day => {
    const [year, month, date] = day.split('-').map(Number);
    return new Date(year, month - 1, date);
};

export const addDays = (day, count) => {
    const date = toDate(day);
    date.setDate(date.getDate() + count);
    return toDay(date);
};

// The Monday of the week to show first: this week, or the coming one at the weekend
export const startingWeek = (today = new Date()) => {
    const weekday = today.getDay(); // 0 is Sunday
    const toMonday = weekday === 0 ? 1 : weekday === 6 ? 2 : 1 - weekday;
    return addDays(toDay(today), toMonday);
};

export const dayLabel = (day, options = { weekday: 'short', month: 'short', day: 'numeric' }) =>
    toDate(day).toLocaleDateString('en-US', options);

export const clock = time => {
    const [hours, minutes] = time.split(':').map(Number);
    return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${hours < 12 ? 'a' : 'p'}`;
};

export const timeLabel = entry => entry.start_time ? `${clock(entry.start_time)}–${clock(entry.end_time)}` : 'All day';

export const typeNames = { ONSITE: 'On site', REMOTE: 'Remote', OFF: 'Time off' };

export const whereLabel = entry =>
    entry.type === 'OFF' ? 'Time off'
        : entry.type === 'REMOTE' ? ['Remote', entry.customer?.customer_name].filter(Boolean).join(' · ')
            : entry.customer?.customer_name ?? 'On site';

export const covers = (entry, day) => entry.scheduled_date <= day && day <= (entry.end_date ?? entry.scheduled_date);

// Do two entries on the same day take up the same time? All day takes all of it.
export const overlaps = (a, b) => !a.start_time || !b.start_time || (a.start_time < b.end_time && b.start_time < a.end_time);

export const isWeekend = day => [0, 6].includes(toDate(day).getDay());
export const mondayOf = day => addDays(day, -((toDate(day).getDay() + 6) % 7));
// on call runs Friday to Friday: the Friday that started the turn covering this day
export const lastFriday = day => addDays(day, -((toDate(day).getDay() + 2) % 7));

// The weeks, Monday to Sunday, that cover a month given as "2026-12"
export const monthWeeks = month => {
    const weeks = [];
    for (let monday = mondayOf(`${month}-01`); monday.slice(0, 7) <= month; monday = addDays(monday, 7)) {
        weeks.push([0, 1, 2, 3, 4, 5, 6].map(n => addDays(monday, n)));
    }
    return weeks;
};

export const addMonths = (month, count) => {
    const date = toDate(`${month}-01`);
    date.setMonth(date.getMonth() + count);
    return toDay(date).slice(0, 7);
};

export const companyLabel = companyDay =>
    companyDay.type === 'HOLIDAY' ? `Holiday: ${companyDay.name}` : `Out at ${clock(companyDay.leave_time)}: ${companyDay.name}`;
