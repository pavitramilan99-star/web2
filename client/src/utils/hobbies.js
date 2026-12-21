export const HOBBY_CATEGORIES = [
  { name: 'Creative', items: ['Writing', 'Cooking', 'Singing', 'Photography', 'Painting', 'Dancing', 'Poetry', 'Gardening'] },
  { name: 'Fun & Entertainment', items: ['Movies', 'Music', 'Travelling', 'Reading', 'Gaming', 'Web Series', 'Board Games', 'Theatre'] },
  { name: 'Sports & Fitness', items: ['Cricket', 'Badminton', 'Swimming', 'Cycling', 'Gym & Fitness', 'Yoga', 'Running', 'Trekking'] },
  { name: 'Food & Culinary', items: ['Foodie', 'Baking', 'Street Food', 'Exploring Cafes', 'Trying New Cuisines'] },
  { name: 'Social & Lifestyle', items: ['Spending Time with Family', 'Meeting Friends', 'Volunteering', 'Shopping', 'Fashion', 'Pet Lover'] },
  { name: 'Spiritual & Cultural', items: ['Meditation', 'Visiting Temples', 'Celebrating Festivals', 'Classical Music', 'Cultural Events'] },
  { name: 'Travel & Adventure', items: ['Road Trips', 'Mountain Escapes', 'Beach Holidays', 'Camping', 'Solo Travelling'] },
  { name: 'Intellectual & Learning', items: ['Technology', 'History', 'Learning Languages', 'Public Speaking', 'Personal Development'] },
];

export function parseHobbies(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
  } catch { /* Older profiles stored hobbies as a comma-separated string. */ }
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}
