import { useEffect, useMemo, useState } from 'react';
import { questionKeyFor } from '../lib/reviewQueue';
import SubjectCard from './SubjectCard';
import HomeNoticeBanner from './HomeNoticeBanner';
import SponsorBanner from './SponsorBanner';
import DonationBanner from './DonationBanner';
import ExamCountdown from './ExamCountdown';
import { useExams } from '../lib/examSchedule';
import { examStatus } from '../lib/examDates';
import PendingInvites from './PendingInvites';
import LegalFooter from './LegalFooter';
import PullToRefresh from './PullToRefresh';
import Mascot from './Mascot';
import { subjectHueIndex } from '../lib/subjectTheme';
import { useAuth } from '../lib/AuthContext';
import { lastHour, practiceTier } from '../lib/recentPractice';
import { todayStr } from '../lib/streak';
import './Dashboard.css';

// Osh/Bishkek is a fixed UTC+6 year-round (Kyrgyzstan doesn't observe
// DST), so this is deliberately NOT the visitor's device time zone -
// a student studying at 11pm from a device set to a different zone
// should still get "Good night", not whatever their phone thinks it
// is locally.
function kyrgyzstanNow() {
  const utcMs = Date.now() + new Date().getTimezoneOffset() * 60000;
  return new Date(utcMs + 6 * 60 * 60 * 1000);
}

// One time-of-day slot each: headings, an emoji and short nudges. Each
// device goes through them in random order and repeats one only after it
// has shown all the others (see drawPick).
const SLOTS = [
  {
    from: 0, to: 5, emoji: '🦉',
    titles: [
      "Still up",
      "Night owl mode",
      "Burning the midnight oil",
      "Midnight mode",
      "Quiet hours",
      "Deep-night focus",
      "Nocturnal grind",
      "Moonlight medic",
      "Owl rounds",
      "Wide awake",
      "Starlight study",
      "After midnight",
      "Late shift",
      "Moonlit revision",
      "Night rounds",
      "Silent hours",
      "Still going",
      "Dream on soon",
      "Hello, night owl",
      "Small-hours study",
    ],
    nudges: [
      "Late-night grind? A short quiz, then get some sleep.",
      "Sleep locks in what you studied - wrap up soon.",
      "The hours are quiet - great for focus, but not for all-nighters.",
      "One short round, then rest. Your brain files memories while you sleep.",
      "Can't sleep? A few easy questions beat scrolling.",
      "Tired eyes miss details - keep it light and short tonight.",
      "Skim your flagged questions, then call it a night.",
      "Study smart, sleep smarter - just a few questions.",
      "Even your neurons deserve a night shift limit.",
      "One question, one yawn. Make both count.",
      "The textbook will still be there after you sleep.",
      "A tired brain reads 'except' as 'is'. Go gently.",
      "Finish this round, then let your hippocampus do its job.",
      "Night owls pass too, if they remember to sleep.",
      "Five calm questions, then lights out.",
      "Your future patients want you well rested.",
      "Still awake? So is your curiosity. Feed it briefly.",
      "Quiet room, one question, no pressure.",
      "Night shift practice is fine. Keep it short.",
      "Save the hard chapter for a rested brain.",
    ],
  },
  {
    from: 5, to: 8, emoji: '🌅',
    titles: [
      "Rise and shine",
      "Early bird",
      "Up before the sun",
      "First light",
      "Sunrise session",
      "Early start",
      "Dawn patrol",
      "Morning rounds",
      "Sunrise scholar",
      "Good morning",
      "Wakey wakey",
      "Fresh off bed",
      "Morning, champ",
      "Bright and early",
      "Sun's up soon",
      "First round",
      "Early rounds",
      "Hello, sunshine",
      "New day",
      "Head start",
    ],
    nudges: [
      "Early-bird practice: 10 questions before the day begins?",
      "Early mornings are prime memory time - start with a quick test.",
      "Beat the rush: a few questions now, and your day is already a win.",
      "Quiet morning, sharp mind - try a topic you find tricky.",
      "Start with your weakest topic while your focus is fresh.",
      "A short round now sets the tone for the whole day.",
      "Coffee first, then five quick questions?",
      "Revise last night's topic while it is still settling in.",
      "The hostel is asleep. Your head start is awake.",
      "Wake your neurons before you wake your roommate.",
      "One topic before breakfast feels like a superpower.",
      "Today's first correct answer is waiting for you.",
      "Small morning rounds grow into big exam marks.",
      "Stretch, sip some water, then try five questions.",
      "Early effort is quiet, but it shows on exam day.",
      "Start now and thank yourself at 8 pm.",
      "The sun is rising and so is your score.",
      "A fresh page, a fresh mind, a fresh round.",
      "Early questions, easier evenings.",
      "Morning you is brilliant. Put that to use.",
    ],
  },
  {
    from: 8, to: 12, emoji: '☀️',
    titles: [
      "Fresh start",
      "Prime study time",
      "Let's get going",
      "Morning momentum",
      "Brain at full power",
      "Ready, set, study",
      "Big-focus hours",
      "Rounds begin",
      "Good morning, doc",
      "Good morning",
      "Hello, doctor",
      "Morning, champ",
      "Game on",
      "Time to shine",
      "Sharp and ready",
      "Let's learn",
      "Class-ready",
      "Make it count",
      "Full charge",
      "On a roll",
    ],
    nudges: [
      "Fresh mind - a great time to tackle a tough topic.",
      "Warm up with a quick quiz before lectures.",
      "Pick a weak topic and knock it out this morning.",
      "Try a timed round while your focus is at its peak.",
      "Ten questions now, and the rest of the day feels lighter.",
      "Check your Weak Topics - mornings are made for them.",
      "Review yesterday's wrong answers before they fade.",
      "Stack a small win early: one topic, one round.",
      "Diagnosis: ready to learn. Treatment: one quiz.",
      "Future doctor, your morning dose of MCQs is here.",
      "A wrong answer now is a right answer in the exam.",
      "Read the whole question. Then read it again.",
      "Ask why the other options are wrong. That is the gold.",
      "Momentum is easier to keep than to find.",
      "One honest round shows what to revise today.",
      "Your brain is warmed up. Put it to work.",
      "Attendance marked. Now mark a few answers.",
      "Pick the subject you keep postponing.",
      "Curious mind today, confident doctor tomorrow.",
      "Start with one question. The rest will follow.",
    ],
  },
  {
    from: 12, to: 14, emoji: '🥪',
    titles: [
      "Lunch break",
      "Midday reset",
      "Refuel time",
      "Noon check-in",
      "Break-time brain boost",
      "Halfway there",
      "Lunchtime learning",
      "Snack and revise",
      "Midday rounds",
      "Good afternoon",
      "Tiffin time",
      "Lunch rounds",
      "Midday boost",
      "Snack break",
      "Quick bite",
      "Pause and recall",
      "Noon rounds",
      "Hungry to learn",
      "Half-time",
      "Take five",
    ],
    nudges: [
      "Lunch break? A 10-question round fits right in.",
      "Quick midday revision keeps the morning's lectures fresh.",
      "Five minutes with your flagged questions while you eat?",
      "Recharge the body, then give the brain a little workout.",
      "A short quiz between lectures keeps knowledge warm.",
      "Halfway through the day - one quick round to keep your streak alive.",
      "Try a random 25 - light, quick and good for recall.",
      "Use the break to revisit a topic that felt shaky this morning.",
      "Food for you, questions for your brain.",
      "A quick round goes well with your lunch.",
      "No need to study a chapter. Just answer five.",
      "Chew slowly, think quickly.",
      "Test a friend between bites.",
      "Short breaks, small quizzes, solid memory.",
      "Refill your water bottle and your recall.",
      "Ten questions fit before the next class.",
      "Feed the stomach first, then the synapses.",
      "A mini quiz makes a fine dessert.",
      "Lunch gossip can wait two minutes.",
      "Halfway there. Check what you remember.",
    ],
  },
  {
    from: 14, to: 17, emoji: '💪',
    titles: [
      "Afternoon push",
      "Power hour",
      "Stay in the zone",
      "Second wind",
      "Focus mode on",
      "Finish strong",
      "Afternoon grind",
      "Keep the pulse up",
      "Afternoon rounds",
      "Good afternoon",
      "Keep going",
      "Stay sharp",
      "Back at it",
      "Push a little",
      "Charge up",
      "No slowing down",
      "Post-lunch rounds",
      "Heads up",
      "You've got this",
      "One more topic",
    ],
    nudges: [
      "Afternoon slump? A short quiz wakes the brain up.",
      "Revise today's lecture while it is still fresh.",
      "Try a timed round - a little pressure sharpens recall.",
      "Lecture done? Test yourself on it right now.",
      "Small steps count: one topic, one round, then a break.",
      "Beat the slump with something active - a quick quiz works.",
      "Challenge a friend to a round - it's more fun together.",
      "Open your Weak Topics and pick just one to fix.",
      "Sleepy after lunch? Let a question wake you.",
      "Consistency beats one heroic night of cramming.",
      "Every mistake here is one less on exam day.",
      "If it feels hard, that is your brain growing.",
      "Try explaining one answer aloud, like a viva.",
      "Don't wait to feel ready. Practise until you are.",
      "One more topic and the evening is yours.",
      "Progress is quiet. Keep collecting it.",
      "Low energy? Try an easy topic and build up.",
      "Turn a slow hour into a useful one.",
      "Your notes are read. Now test them.",
      "A quick round, then you've earned a stretch.",
    ],
  },
  {
    from: 17, to: 21, emoji: '🌆',
    titles: [
      "Evening session",
      "Golden hour",
      "Time to revise",
      "Sunset study",
      "Wrap-up time",
      "Quiet evening",
      "Evening focus",
      "Evening rounds",
      "Chai and MCQs",
      "Good evening",
      "Evening, doc",
      "Chai break",
      "Twilight study",
      "Recap time",
      "Back home",
      "Sundown session",
      "Revision o'clock",
      "Nice to see you",
      "Unwind and learn",
      "Dusk drill",
    ],
    nudges: [
      "Evening revision: go over what you learned today.",
      "Review your wrong answers - that is where the marks are.",
      "A calm evening round beats a last-minute cram.",
      "Recap today's topics - spaced revision beats re-reading.",
      "Check the leaderboard, then earn your spot with a round.",
      "Ten good questions now will make tomorrow feel easier.",
      "Go through Review Mistakes while today is fresh.",
      "Evenings are perfect for a full topic run - settle in.",
      "Chai, calm and a few good questions.",
      "What did today teach you? Prove it in one round.",
      "Revisit the question that beat you yesterday.",
      "You showed up today. Now add ten questions.",
      "Turn today's confusion into tonight's clarity.",
      "A little every evening, and exams feel smaller.",
      "Your streak would love a visit right now.",
      "Compare with a friend, then learn from each other.",
      "Before the reels, one round.",
      "Evening is calm. Your revision can be too.",
      "Count today as a win with one more round.",
      "Old topics miss you. Visit one tonight.",
    ],
  },
  {
    from: 21, to: 24, emoji: '🌙',
    titles: [
      "Winding down",
      "One last round",
      "Before bed",
      "Night session",
      "Last stretch",
      "Late-evening focus",
      "Calm night study",
      "Sleepy scholar",
      "Final rounds",
      "Good evening",
      "Almost done",
      "Night, doc",
      "Final lap",
      "Lights low",
      "Cosy revision",
      "Day's last quiz",
      "Slow and steady",
      "Moon is up",
      "Nearly bedtime",
      "Sign-off round",
    ],
    nudges: [
      "A quick revision before bed helps it stick overnight.",
      "Wind down with a few questions, then rest well.",
      "Skim what you learned today - your brain sorts it while you sleep.",
      "Keep it light tonight: one short round and you are done.",
      "Review a few wrong answers, then switch off the screen.",
      "End the day on a win - a quick quiz, then sleep.",
      "Don't cram tonight - a short review beats a long slog.",
      "Tomorrow-you will thank you for a few questions tonight.",
      "Close the day with something you know a bit better.",
      "One last question, not one last chapter.",
      "Good doctors are built one ordinary day at a time.",
      "You did enough if you learned one new thing.",
      "Revise gently. Panic never helped a memory.",
      "Let the last thing you read be worth remembering.",
      "Proud of today or not, tomorrow is a fresh round.",
      "Five questions, then goodnight to Med101.",
      "Tuck in one last fact for the night.",
      "Small revision, sweet dreams.",
      "No need to finish everything today.",
      "Well done for showing up. Rest is next.",
    ],
  },
];

// Headings and nudges picked by last-hour accuracy (see practiceTier).
const TIERS = {
  'high': {
    emoji: '🎯',
    titles: [
      "Sharp shooter",
      "On target",
      "Brilliant run",
      "Top form",
      "Superb work",
      "Nailing it",
      "Clean sweep",
      "Star performer",
    ],
    nudges: [
      "Your accuracy this past hour is excellent. Keep it up.",
      "You clearly know this. Try a tougher topic.",
      "Great answers. Ready for a timed round?",
      "Strong recall. Help a friend with this topic.",
      "That is exam-ready form.",
      "Right answers, steady mind. Lovely work.",
      "Level up: pick your weakest subject next.",
      "Consistency like this wins exams.",
    ],
  },
  'mid': {
    emoji: '📈',
    titles: [
      "Good going",
      "Getting there",
      "Nice progress",
      "Solid effort",
      "Keep climbing",
      "Well played",
      "On the way up",
      "Building up",
    ],
    nudges: [
      "Good work. Check the ones you missed.",
      "A few tweaks and you'll be above 80%.",
      "Read the explanations. Each one is a free mark.",
      "You're improving. Try one more round.",
      "Slow down on tricky wording and watch the score rise.",
      "Half the battle is won. Sharpen the rest.",
      "Revise this topic once, then retry.",
      "Steady progress beats a lucky score.",
    ],
  },
  'low': {
    emoji: '🌱',
    titles: [
      "Don't give up",
      "Every try counts",
      "Learning mode",
      "Fresh attempt",
      "Stay with it",
      "Chin up",
      "Still growing",
      "Keep trying",
    ],
    nudges: [
      "Tough round. Review your mistakes before the next one.",
      "Wrong answers show you exactly what to study.",
      "Take one small topic and master it first.",
      "Slow down and read every option.",
      "Open Review Mistakes. It helps more than speed.",
      "Every doctor once got these wrong too.",
      "Read the notes for ten minutes, then retry.",
      "A low score today is a study plan, not a verdict.",
    ],
  },
  'marathon-high': {
    emoji: '🏆',
    titles: [
      "Unstoppable",
      "Marathon champ",
      "Legendary hour",
      "Machine mode",
      "Incredible run",
      "Record pace",
      "Powerhouse",
      "Phenomenal",
    ],
    nudges: [
      "200+ questions with great accuracy. Outstanding!",
      "Huge hour. Take a short break, you've earned it.",
      "Amazing focus. Drink some water now.",
      "That is serious mastery. Rest your eyes a moment.",
      "Brilliant marathon. Let it sink in with a pause.",
      "You're flying. A five-minute walk will keep it going.",
      "Speed and accuracy together. Superb.",
      "Enormous effort. Stretch before the next set.",
    ],
  },
  'marathon-mid': {
    emoji: '⚡',
    titles: [
      "Big effort",
      "Full speed",
      "Busy hour",
      "Hard at work",
      "High energy",
      "Long run",
      "Going strong",
      "Fast lane",
    ],
    nudges: [
      "Great effort. Slow down a little and read the explanations.",
      "So many questions! Now revisit the ones you missed.",
      "Quality next: aim higher on a smaller set.",
      "Take a break, then review your mistakes.",
      "Your stamina is great. Add a bit more care.",
      "Pause on each wrong answer. That's where marks are.",
      "Fifty careful questions can beat a hundred quick ones.",
      "Breathe, sip water, and take the next set slower.",
    ],
  },
  'marathon-low': {
    emoji: '🐢',
    titles: [
      "Slow down, doc",
      "Easy does it",
      "Take a breath",
      "Pause a moment",
      "Gently now",
      "Time to review",
      "Less rush",
      "Steady on",
    ],
    nudges: [
      "Speed isn't helping yet. Review your mistakes first.",
      "Try 20 questions slowly and read every explanation.",
      "Take a short break. A fresh mind answers better.",
      "Don't just tap through. Think, then choose.",
      "Pick one topic and read it before the next round.",
      "Accuracy first. Speed will follow.",
      "Lots of energy! Now point it at understanding.",
      "Stop, stretch, and come back to Review Mistakes.",
    ],
  },
};

// One pick until the app is reopened or another quiz is finished, so the
// text doesn't flicker on re-render.
const picks = {};

function drawPick(key, list, round) {
  const id = `${key}:${round}`;
  if (picks[id] !== undefined) return list[picks[id]];
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(`med101-greet-${key}`)) || {};
  } catch { /* storage blocked: plain random */ }
  let left = Array.isArray(saved.left) ? saved.left.filter((i) => i < list.length) : [];
  if (!left.length) left = list.map((_, i) => i).filter((i) => i !== saved.last);
  const [index] = left.splice(Math.floor(Math.random() * left.length), 1);
  try {
    localStorage.setItem(`med101-greet-${key}`, JSON.stringify({ left, last: index }));
  } catch { /* ignore */ }
  picks[id] = index;
  return list[index];
}

function getGreeting(kgNow, recentQuizzes) {
  const hour = kgNow.getHours();
  const slot = SLOTS.find((x) => hour >= x.from && hour < x.to) || SLOTS[0];
  const practice = lastHour(recentQuizzes);
  const tier = practiceTier(practice);
  const set = tier ? TIERS[tier] : slot;
  const key = tier || slot.from;
  return {
    title: drawPick(`title-${key}`, set.titles, practice.latest),
    emoji: set.emoji,
    nudge: drawPick(`nudge-${key}`, set.nudges, practice.latest),
  };
}

// Matches the old site's #screen-subject layout: centered icon+title+sub
// header, then the scrolling notice, then a centered max-width subj-grid.
export default function Dashboard({ resumeCard, mainSubjectMeta, subjectGroup, subjectAddedAt, questions, onSelectSubject, onComingSoon, onPracticeTopic, onAcceptInvite, onRefresh, semesterId, guest = false, guestPreviewSubjects, onLoginRequired, guestSemesters = [], onGuestSemester }) {
  const { user, profile } = useAuth();
  // Exam dates for this semester: one card at the top plus a date line on each subject.
  // (Visitors who aren't signed in can't read them, so skip the lookup.)
  const exams = useExams(guest ? null : semesterId);
  const examBySubject = {};
  for (const e of exams) {
    const status = examStatus(e);
    if (status && !examBySubject[e.subject]) examBySubject[e.subject] = status;
  }
  // Re-check the clock every minute so the greeting flips at the hour
  // boundary even if the page has been left open.
  const [kgNow, setKgNow] = useState(kyrgyzstanNow);
  useEffect(() => {
    const id = setInterval(() => setKgNow(kyrgyzstanNow()), 60000);
    return () => clearInterval(id);
  }, []);
  const firstName = (profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'there').split(' ')[0];
  // Only meaningful if written today; otherwise the badge starts back at 0.
  const questionsToday = profile?.questionsTodayDate === todayStr() ? (profile?.questionsToday || 0) : 0;

  const greeting = guest
    ? { title: 'Welcome to Med101', emoji: '👋', nudge: '' }
    : getGreeting(kgNow, profile?.recentQuizzes);

  const subjectStats = useMemo(() => {
    const topicsBySubject = {};
    const countsBySubject = {};
    for (const q of questions) {
      const main = subjectGroup[q.s];
      if (!main) continue;
      countsBySubject[main] = (countsBySubject[main] || 0) + 1;
      if (!topicsBySubject[main]) topicsBySubject[main] = new Set();
      topicsBySubject[main].add(q.s);
    }
    const result = {};
    for (const main in mainSubjectMeta) {
      result[main] = {
        questionCount: countsBySubject[main] || 0,
        topicCount: topicsBySubject[main] ? topicsBySubject[main].size : 0,
      };
    }
    return result;
  }, [questions, subjectGroup, mainSubjectMeta]);

  // Per-subject practice summary, counted in UNIQUE questions: practising the
  // same 50 questions three times is 50 answered, not 150. Built from the
  // per-question records (answeredKeys / correctKeys) plus the older
  // seenQuestions list for practice done before those existed. Accuracy uses
  // each question's most recent answer; for subjects with no per-question
  // records yet it falls back to the old attempt-based topicStats figure.
  const subjectProgress = useMemo(() => {
    const out = {};
    const answeredSet = new Set(profile?.answeredKeys || []);
    const correctSet = new Set(profile?.correctKeys || []);
    const seenSet = new Set(profile?.seenQuestions || []);
    const legacy = {};
    for (const st of Object.values(profile?.topicStats || {})) {
      if (!st?.mainSubject) continue;
      const l = legacy[st.mainSubject] || (legacy[st.mainSubject] = { answered: 0, correct: 0 });
      l.answered += st.answered || 0;
      l.correct += st.correct || 0;
    }
    if (answeredSet.size || seenSet.size) {
      for (const q of questions) {
        const main = subjectGroup[q.s];
        if (!main) continue;
        const key = questionKeyFor(main, q);
        const tracked = answeredSet.has(key);
        if (!tracked && !seenSet.has(key)) continue;
        const p = out[main] || (out[main] = { answered: 0, tracked: 0, correct: 0 });
        p.answered += 1;
        if (tracked) {
          p.tracked += 1;
          if (correctSet.has(key)) p.correct += 1;
        }
      }
    }
    const result = {};
    for (const main of new Set([...Object.keys(out), ...Object.keys(legacy)])) {
      const u = out[main];
      const l = legacy[main];
      if (u && u.answered > 0) {
        const pct = u.tracked > 0
          ? Math.round((u.correct / u.tracked) * 100)
          : (l && l.answered ? Math.round((l.correct / l.answered) * 100) : 0);
        result[main] = { answered: u.answered, correct: Math.round((pct / 100) * u.answered) };
      } else if (l) {
        // Nothing mapped to the current question bank - keep the old figure.
        result[main] = { answered: l.answered, correct: l.correct };
      }
    }
    return result;
  }, [profile?.answeredKeys, profile?.correctKeys, profile?.seenQuestions, profile?.topicStats, questions, subjectGroup]);

  // Subjects with an upcoming exam come first, nearest exam on top; the rest
  // keep their normal order after them. (No exam dates shown = normal order.)
  const orderedSubjects = Object.entries(mainSubjectMeta)
    .map((entry, i) => ({ entry, i, days: examBySubject[entry[0]]?.days ?? Infinity }))
    .sort((a, b) => (a.days === b.days ? a.i - b.i : a.days - b.days))
    .map((x) => x.entry);

  return (
    <>
      <div className="screen-subject">
        {onRefresh && <PullToRefresh onRefresh={onRefresh} />}
        {!guest && <SponsorBanner />}
        {!guest && <DonationBanner />}
        <div className="dashboard-greeting">
          <Mascot mood="wave" size={68} className="dashboard-mascot" />
          <div className="dashboard-greeting-text">{guest ? `${greeting.title} ${greeting.emoji}` : `${greeting.title}, ${firstName} ${greeting.emoji}`}</div>
          {greeting.nudge ? <div className="dashboard-nudge">{greeting.nudge}</div> : null}
          {questionsToday > 0 && (
            <span className="dashboard-badge">📝 {questionsToday} question{questionsToday === 1 ? '' : 's'} today</span>
          )}
        </div>
        {guest ? (
          guestSemesters.length > 1 && (
            <div className="guest-sem-row" role="group" aria-label="Choose semester">
              {guestSemesters.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`guest-sem-chip${g.id === semesterId ? ' active' : ''}`}
                  onClick={() => onGuestSemester?.(g.id)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )
        ) : (
          <div className="dash-top">
            {resumeCard}
            <HomeNoticeBanner semesterId={semesterId} />
            <PendingInvites onAccept={onAcceptInvite} />
            <ExamCountdown exams={exams} />
          </div>
        )}

        <div className="subj-grid">
          {orderedSubjects.map(([name, meta], idx) => {
            // Visitors can't read admin-uploaded questions, so their counts would be
            // wrong: show every subject as open and leave the counts off.
            const hasQuestions = guest || (subjectStats[name]?.questionCount || 0) > 0;
            // The static "Content coming soon" desc lives in the semester
            // JSON (see y2s1/y2s2.json) - once an upload gives this subject
            // real questions, that label would be actively wrong, so drop
            // it here rather than requiring a JSON edit + redeploy just to
            // clear it. The real topic/question counts already render
            // below regardless.
            const rawDesc = hasQuestions && meta.desc === 'Content coming soon' ? '' : meta.desc;
            const hideDesc = guest && /coming soon/i.test(meta.desc || '');
            // The semester JSON bakes "– N topics, M questions" into the
            // desc, and the card's meta line shows the same counts, so
            // strip it here. Also hide a desc that just repeats the name.
            const stripped = (rawDesc || '').replace(/\s*[–—·-]\s*\d+\s+topics?\s*[,·]\s*\d+\s+questions?\s*$/i, '').trim();
            const desc = stripped.toLowerCase() === name.toLowerCase() ? '' : stripped;
            const prog = subjectProgress[name];
            return (
              <SubjectCard
                key={name}
                index={idx}
                emoji={meta.emoji}
                name={name}
                desc={hasQuestions && !guest ? '' : (hideDesc ? '' : desc)}
                questionCount={guest ? undefined : subjectStats[name]?.questionCount}
                topicCount={guest ? undefined : subjectStats[name]?.topicCount}
                addedAt={guest ? undefined : subjectAddedAt?.[name]}
                trace
                build
                hue={subjectHueIndex(name, mainSubjectMeta)}
                exam={guest ? null : (examBySubject[name] || null)}
                progress={prog && prog.answered > 0 ? { answered: prog.answered, pct: Math.round((prog.correct / prog.answered) * 100) } : null}
                onClick={() => (guest ? (guestPreviewSubjects?.has(name) ? onSelectSubject?.(name) : onLoginRequired?.(name)) : hasQuestions ? onSelectSubject?.(name) : onComingSoon?.(name))}
              />
            );
          })}
        </div>
      </div>
      <LegalFooter />
    </>
  );
}
