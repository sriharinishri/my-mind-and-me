/** Fixed lists used across the app. */

export interface Mood { key: string; label: string; color: string; score: number }
export const MOODS: Mood[] = [
  { key: 'motivated', label: 'Motivated', color: 'var(--t3)', score: 5 },
  { key: 'great', label: 'Great', color: 'var(--t2)', score: 5 },
  { key: 'happy', label: 'Happy', color: 'var(--t4)', score: 5 },
  { key: 'excited', label: 'Excited', color: 'var(--t4)', score: 5 },
  { key: 'blown', label: 'Blown away', color: 'var(--t4)', score: 5 },
  { key: 'calm', label: 'Calm', color: 'var(--t3)', score: 4 },
  { key: 'mindful', label: 'Mindful', color: 'var(--t3)', score: 4 },
  { key: 'good', label: 'Good', color: 'var(--t2)', score: 4 },
  { key: 'grateful', label: 'Grateful', color: 'var(--t3)', score: 4 },
  { key: 'okay', label: 'Okay', color: 'var(--t4)', score: 3 },
  { key: 'silent', label: 'Silent', color: 'var(--t4)', score: 3 },
  { key: 'tired', label: 'Tired', color: 'var(--t4)', score: 2 },
  { key: 'anxious', label: 'Anxious', color: 'var(--t4)', score: 2 },
  { key: 'low', label: 'Low', color: 'var(--t4)', score: 2 },
  { key: 'sad', label: 'Sad', color: 'var(--t2)', score: 1 },
  { key: 'crying', label: 'Crying', color: 'var(--t1)', score: 1 },
  { key: 'frustrated', label: 'Frustrated', color: 'var(--t3)', score: 1 },
  { key: 'angry', label: 'Angry', color: 'var(--t2)', score: 1 },
  { key: 'bad', label: 'Heavy', color: 'var(--t1)', score: 1 },
];
/** Colours given to moods you add yourself, in turn. */
export const MOOD_COLORS = ['var(--t3)', 'var(--t3)', 'var(--t4)', 'var(--t2)', 'var(--t4)', 'var(--t2)'];

export const SPEND = ['Food', 'Groceries', 'Travel', 'Shopping', 'Beauty', 'Bills', 'Health', 'Fun', 'Gifts', 'Other'];
export const INCATS = ['Salary', 'Shoot / freelance', 'Business', 'Gift', 'Refund', 'Interest', 'Other'];
export const SAVECATS = ['Savings account', 'RD / FD', 'Gold', 'Chit', 'Mutual fund', 'Emergency fund', 'Other'];
export type MoneyKind = 'spend' | 'income' | 'save';
export const MONEY_KINDS: { key: MoneyKind; label: string; color: string; cats: string[] }[] = [
  { key: 'spend', label: 'Spent', color: 'var(--t3)', cats: SPEND },
  { key: 'income', label: 'Income', color: 'var(--t3)', cats: INCATS },
  { key: 'save', label: 'Saved', color: 'var(--t2)', cats: SAVECATS },
];

export const ECATS = ['Birthday', 'Anniversary', 'Shoot', 'Function', 'Reminder', 'Appointment', 'Exam', 'Goal', 'Shopping', 'Bill / renewal', 'Other'];
export type EventType = 'bd' | 'sh' | 'ev';
export const EVENT_TYPES: { key: EventType; label: string; color: string }[] = [
  { key: 'bd', label: 'Birthdays & anniversaries', color: 'var(--t3)' },
  { key: 'sh', label: 'Shoots', color: 'var(--t3)' },
  { key: 'ev', label: 'Events, functions & reminders', color: 'var(--t2)' },
];
export const REMIND_OPTS: [string, string][] = [['', 'No reminder'], ['0', 'On the day'], ['1', '1 day before'], ['2', '2 days before'], ['3', '3 days before'], ['7', '1 week before']];

export const SYMS = ['Cramps', 'Headache', 'Bloating', 'Back pain', 'Breast tenderness', 'Acne', 'Fatigue', 'Nausea', 'Mood swings', 'Spotting', 'Low sleep', 'Anxious'];
export const FLOWS = ['None', 'Spotting', 'Light', 'Medium', 'Heavy'];
export const AREAS = ['Career / learning', 'Health / fitness', 'Money', 'Personal growth', 'Relationships / family', 'Fun / creativity'];
export const YAREAS = ['Personal growth', 'Career / studies', 'Fitness / health', 'Money / savings', 'Relationships', 'Travel / experiences', 'Skills / hobbies'];
export const BAREAS = ['Self', 'Career', 'Travel', 'Health', 'Love', 'Home', 'Money'];
export const HABITS = ['Meditation / quiet time', 'Reading', 'English / Hindi practice', 'Coding / career learning', 'Dance / hobby / creative time', 'Journaling / self-care'];
export const TASK_TYPES = ['Personal', 'Work', 'Shoots', 'Career', 'Home', 'Health', 'Money', 'Study', 'Family'];
export const PRIORITIES: [string, string][] = [['high', 'High'], ['med', 'Medium'], ['low', 'Low']];
export const LONGSUGG: [string, string][] = [['Apply / update PAN card', 'Personal'], ['New ATM / debit card', 'Money'], ['Pay LIC premium', 'Money'], ['Renew driving licence', 'Personal'], ['Passport', 'Personal']];
export const WTYPES = ['Gym', 'Walk', 'Run', 'Yoga', 'Home workout', 'Dance', 'Cycling', 'Swimming', 'Sports', 'Stretching', 'Other'];
export const DIETRULES = ['No sugar', 'No junk or fried food', 'Dinner before 8 pm', 'Protein in every meal', '2.5 litres of water', 'Fruit or salad', 'No late-night snacking'];
export const CARESUGG: [string, string][] = [['Cleanser', 'AM'], ['Moisturiser', 'AM'], ['Sunscreen', 'AM'], ['Remove makeup and cleanse', 'PM'], ['Night cream or serum', 'PM'], ['Lip balm', 'PM'], ['Hair oil', 'Weekly'], ['Face mask', 'Weekly'], ['Nails and feet', 'Weekly']];
export const SIZES: [string, string][] = [['bust', 'Bust'], ['waist', 'Waist'], ['uhip', 'Upper hips'], ['lhip', 'Lower hips'], ['glute', 'Glutes'], ['arm', 'Arms'], ['thigh', 'Thighs'], ['weight', 'Weight']];
export const WDAYS: [string, string][] = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
export const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const QUOTES: [string, string][] = [
  ['Keep your face to the sunshine and you cannot see a shadow.', 'Helen Keller'],
  ['I am not afraid of storms, for I am learning how to sail my ship.', 'Louisa May Alcott'],
  ['Hope is the thing with feathers that perches in the soul.', 'Emily Dickinson'],
  ['The journey of a thousand miles begins with one step.', 'Lao Tzu'],
  ['Nature does not hurry, yet everything is accomplished.', 'Lao Tzu'],
  ['The happiness of your life depends upon the quality of your thoughts.', 'Marcus Aurelius'],
  ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
  ['Go confidently in the direction of your dreams.', 'Henry David Thoreau'],
  ['You are allowed to rest. Rest is part of growing.', 'A gentle reminder'],
  ['Small steps every day still take you somewhere new.', 'A gentle reminder'],
  ['Be as kind to yourself as you are to the people you love.', 'A gentle reminder'],
  ['Well begun is half done.', 'Aristotle'],
  ['Knowing yourself is the beginning of all wisdom.', 'Aristotle'],
  ['There is no charm equal to tenderness of heart.', 'Jane Austen'],
  ['Your feelings are valid, and they will pass like weather.', 'A gentle reminder'],
  ['My mind, my rules. I choose what grows here.', 'A gentle reminder'],
];
export const DAYLINES = ['Small steps count', 'Progress, not perfection', 'Be gentle with yourself', 'One thing at a time', 'You are becoming', 'Rest is productive too', 'Choose what matters'];

/** Daily challenge ideas shown when the challenge box is empty. */
export const CHALLENGES = ['No phone for the first hour', 'Drink 8 glasses of water', '10,000 steps', 'No sugar today', 'Read 10 pages', 'Sleep before 11 pm', 'Say no to one thing that drains you', 'Compliment someone', '20 minutes of workout', 'Finish the hardest task first'];
