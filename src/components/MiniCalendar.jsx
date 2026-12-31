// Emoji-sized calendar showing the exam's own date (the 📅 emoji is a fixed
// picture, often "17 July"). Takes text like "20 Jan 2027".
export default function MiniCalendar({ dateText }) {
  const [day, month] = String(dateText).split(' ');
  return (
    <span aria-hidden="true" style={{
      display: 'inline-flex', flexDirection: 'column', width: '1.55em', height: '1.6em',
      verticalAlign: 'middle', marginRight: 6, borderRadius: 4, overflow: 'hidden',
      background: '#fff', textAlign: 'center', lineHeight: 1, textShadow: 'none', fontFamily: 'Inter, sans-serif',
    }}>
      <span style={{ background: '#e5484d', color: '#fff', fontSize: '.52em', fontWeight: 700, padding: '2px 0', textTransform: 'uppercase' }}>{month?.slice(0, 3)}</span>
      <span style={{ color: '#111', fontSize: '.85em', fontWeight: 800, margin: 'auto 0' }}>{day}</span>
    </span>
  );
}
