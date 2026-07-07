import { problems } from "./problems";

export interface Mentor {
  id: string;
  name: string;
  initials: string;
  title: string;
  topic: string;
  bio: string;
  /** Problem IDs this mentor likes to ask. */
  questionIds: string[];
}

const ids = problems.map((p) => p.id);
const has = (id: string) => ids.includes(id);
const pick = (...wanted: string[]) => wanted.filter(has);

export const mentors: Mentor[] = [
  {
    id: "aarav",
    name: "Aarav P.",
    initials: "AP",
    title: "SDE-2 @ Google",
    topic: "Arrays & Hashing",
    bio: "Loves clean array tricks and hash-map patterns. Expect follow-ups on time complexity.",
    questionIds: pick("two-sum", "contains-duplicate", "single-number", "max-subarray"),
  },
  {
    id: "meera",
    name: "Meera S.",
    initials: "MS",
    title: "Senior Engineer @ Meta",
    topic: "Dynamic Programming",
    bio: "DP enthusiast — start with brute force, then optimise step by step.",
    questionIds: pick("climbing-stairs", "best-time-stock", "max-subarray", "longest-substring"),
  },
  {
    id: "rahul",
    name: "Rahul K.",
    initials: "RK",
    title: "Staff Engineer @ Amazon",
    topic: "Strings & Two Pointers",
    bio: "Focuses on string manipulation and pointer techniques. Walk through edge cases.",
    questionIds: pick("reverse-string", "valid-parentheses", "palindrome-number", "longest-substring"),
  },
  {
    id: "sara",
    name: "Sara T.",
    initials: "ST",
    title: "Tech Lead @ Microsoft",
    topic: "Searching & Intervals",
    bio: "Expect binary search variants and interval merging questions.",
    questionIds: pick("binary-search", "merge-intervals", "trap-rain", "fizzbuzz"),
  },
];

export const getMentor = (id?: string | null) =>
  mentors.find((m) => m.id === id) || mentors[0];