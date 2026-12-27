import { z } from "zod";
export const languages = ["Python", "Java", "C++", "JavaScript", "C"] as const;
export type Language = (typeof languages)[number];
export const topics = [
  "Arrays",
  "Strings",
  "Two Pointers",
  "Sliding Window",
  "Hashing",
  "Linked Lists",
  "Stacks",
  "Queues",
  "Searching",
  "Sorting",
  "Recursion",
  "Backtracking",
  "Greedy Algorithms",
  "Trees",
  "Binary Search Trees",
  "Heaps",
  "Graphs",
  "Dynamic Programming",
  "Bit Manipulation",
  "Tries",
  "Segment Trees",
  "Disjoint Set Union",
  "Advanced Graph Algorithms",
];
export const options = {
  educationLevel: [
    "School",
    "Undergraduate",
    "Postgraduate",
    "Professional",
    "Self-taught",
    "Other",
  ],
  experienceLevel: [
    "Complete Beginner",
    "Beginner",
    "Intermediate",
    "Advanced",
  ],
  preferredLanguages: [...languages, "Other"],
  learningGoals: [
    "Master Data Structures and Algorithms",
    "Prepare for technical interviews",
    "Prepare for placements",
    "Improve competitive programming",
    "Understand algorithms visually",
    "Improve problem-solving skills",
    "Participate in coding contests",
  ],
  dailyLearningTarget: [
    "15 minutes",
    "30 minutes",
    "1 hour",
    "2 hours",
    "More than 2 hours",
  ],
  interestedTopics: [...topics, "Competitive Programming", "Advanced DSA"],
  learningPreferences: [
    "Visual explanations",
    "Step-by-step theoretical explanations",
    "Hands-on coding practice",
    "AI-assisted learning",
    "A combination of everything",
  ],
};
export const avatars = [
  "Orbit",
  "Rocket",
  "Bot",
  "Cat",
  "Ghost",
  "Flame",
  "Bird",
  "Gem",
];
export const steps = [
  "Welcome",
  "Profile",
  "Experience",
  "Languages",
  "Goals",
  "Daily target",
  "Topics",
  "Learning style",
  "Your plan",
];
export const emptyPrefs = {
  displayName: "",
  avatar: avatars[0],
  educationLevel: "",
  institution: "",
  experienceLevel: "",
  preferredLanguages: [] as string[],
  learningGoals: [] as string[],
  dailyLearningTarget: "",
  interestedTopics: [] as string[],
  learningPreferences: "",
};
export type Prefs = typeof emptyPrefs;
export const fields = Object.keys(options) as (keyof typeof options)[];
export const minutes = (p: Prefs) =>
  [15, 30, 60, 120, 150][
    options.dailyLearningTarget.indexOf(p.dailyLearningTarget)
  ] || 15;
export const level = (p: Prefs) =>
  p.experienceLevel === "Advanced"
    ? "Hard"
    : p.experienceLevel === "Intermediate"
      ? "Medium"
      : "Easy";
export const defaultLang = (p: Prefs): Language =>
  languages.find(
    (l) => l === p.preferredLanguages.find((s) => s !== "Other"),
  ) || "Python";
const choice = (key: keyof typeof options) =>
  z
    .string()
    .refine((s) => !s || options[key].includes(s), "Invalid preference");
const many = (key: keyof typeof options) =>
  z
    .array(choice(key))
    .max(options[key].length)
    .refine((v) => v.every(Boolean) && new Set(v).size === v.length);
export const profileSchema = z.object({
  displayName: z.string().trim().max(48),
  avatar: z.enum(avatars),
  institution: z.string().trim().max(100),
  educationLevel: choice("educationLevel"),
  experienceLevel: choice("experienceLevel"),
  preferredLanguages: many("preferredLanguages"),
  learningGoals: many("learningGoals"),
  dailyLearningTarget: choice("dailyLearningTarget"),
  interestedTopics: many("interestedTopics"),
  learningPreferences: choice("learningPreferences"),
});
export function missing(p: Prefs, step: number) {
  if (step === 1 && p.displayName.trim().length < 2)
    return "Enter a display name with at least two characters.";
  if (step >= 1 && step <= 7 && !p[fields[step - 1]].length)
    return "Select at least one option to continue.";
  return "";
}
export type Account = {
  id: string;
  email: string;
  verified: boolean;
  role: "student" | "educator" | "admin";
  prefs: Prefs;
  onboardingCompleted: boolean;
  onboardingStep: number;
};
export const testSchema = z.object({
  input: z.string().max(10000),
  output: z.string().max(10000),
  hidden: z.boolean(),
});
export const problemSchema = z.object({
  slug: z.string().regex(/^[a-z][a-z0-9-]{1,59}$/),
  title: z.string().trim().min(2).max(100),
  topic: z.enum(topics),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  companies: z.array(z.string().min(1).max(50)).max(12),
  statement: z.string().min(10).max(5000),
  constraints: z.string().min(1).max(500),
  hints: z.array(z.string().min(1).max(800)).min(1).max(8),
  editorial: z.string().min(10).max(5000),
  tests: z
    .array(testSchema)
    .min(2)
    .max(20)
    .refine(
      (a) => a.some((t) => t.hidden) && a.some((t) => !t.hidden),
      "Provide sample and hidden cases",
    ),
});
export type Problem = z.infer<typeof problemSchema> & {
  attempts?: number;
  accepted?: number;
};
export type Lesson = {
  topic: string;
  concept: string;
  code: string;
  prerequisite: string;
  algorithm: string;
};
export type Verdict = {
  status: string;
  time: number;
  memory: number;
  tests: {
    status: string;
    output?: string;
    error?: string;
    input?: string;
    expected?: string;
    hidden: boolean;
  }[];
};
export type Submission = Verdict & {
  _id: string;
  slug: string;
  language: Language;
  createdAt: string;
  contest?: string;
  code?: string;
};
export type Profile = {
  id: string;
  displayName: string;
  avatar: string;
  institution: string;
  rating: number;
  xp: number;
  solved: number;
  lessons: number;
  badges: string[];
  following?: boolean;
};
export type EventInfo = {
  _id: string;
  name: string;
  start: string;
  end: string;
  problems: string[];
  kind: string;
  joined: boolean;
  participants: number;
  own: boolean;
};
export type Place = {
  user: string;
  name: string;
  points: number;
  penalty: number;
  solved: string[];
  rank: number;
  previous?: number;
  rating?: number;
};
export type Post = {
  _id: string;
  author: string;
  name: string;
  body: string;
  kind: string;
  group?: string;
  parent?: string;
  createdAt: string;
  problem?: string;
};
export type Home = {
  lessons: Lesson[];
  problems: Problem[];
  daily: string;
  weekly: string[];
  bookmarks: string[];
  notes: Record<string, string>;
  completed: string[];
  submissions: Submission[];
  calendar: Record<string, number>;
  study: Record<string, number>;
  success: Record<string, number>;
  solved: string[];
  attempts: number;
  byTopic: Record<string, number>;
  accepted: number;
  streak: number;
  profile: Profile;
  ratings: {
    name: string;
    rank: number;
    previous: number;
    rating: number;
    createdAt: string;
  }[];
  assignments: { _id: string; name: string; due: string; problems: string[] }[];
  notifications: { _id: string; body: string; read: boolean; url: string }[];
};
export function recommendations(h: Home, p: Prefs) {
  const interest = p.interestedTopics;
  const score = (a: Problem) =>
    Number(interest.includes(a.topic)) * 4 +
    Number(a.difficulty === level(p)) * 5 +
    Number(h.completed.includes(a.topic)) * 2 +
    Number(h.byTopic[a.topic] > 0) * 2;
  return h.problems
    .filter((q) => !h.solved.includes(q.slug))
    .sort((a, b) => score(b) - score(a));
}
export function weakTopics(h: Home) {
  return Object.entries(h.byTopic)
    .filter(
      ([topic, count]) =>
        count >
        h.problems.filter((p) => p.topic === topic && h.solved.includes(p.slug))
          .length,
    )
    .sort((a, b) => b[1] - a[1])
    .map((x) => x[0]);
}
