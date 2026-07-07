export type Difficulty = "Easy" | "Medium" | "Hard";
export type Language = "JavaScript" | "TypeScript" | "Python" | "Java" | "C++";

export type ParamType = "int" | "int[]" | "int[][]" | "string" | "bool";
export type ReturnType = "int" | "int[]" | "int[][]" | "string" | "string[]" | "bool";

export interface Signature {
  params: ParamType[];
  returns: ReturnType;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  acceptance: number;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  starters: Record<Language, string>;
  tests: { input: any[]; expected: any }[];
  fnName: string;
  signature: Signature;
}

const js = (sig: string, body = "  // Write your code here\n  ") => `function ${sig} {\n${body}\n}`;
const ts = (sig: string, body = "  // Write your code here\n  ") => `function ${sig} {\n${body}\n}`;
const py = (sig: string, body = "    # Write your code here\n    pass") => `def ${sig}:\n${body}`;
const java = (cls: string, sig: string) => `class Solution {\n  ${sig} {\n    // Write your code here\n  }\n}`;
const cpp = (sig: string) => `#include <bits/stdc++.h>\nusing namespace std;\n\n${sig} {\n  // Write your code here\n}`;

export const problems: Problem[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    acceptance: 54,
    description:
      "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    fnName: "twoSum",
    signature: { params: ["int[]", "int"], returns: "int[]" },
    starters: {
      JavaScript: js("twoSum(nums, target)"),
      TypeScript: ts("twoSum(nums: number[], target: number): number[]"),
      Python: py("twoSum(nums, target)"),
      Java: java("Solution", "public int[] twoSum(int[] nums, int target)"),
      "C++": cpp("vector<int> twoSum(vector<int>& nums, int target)"),
    },
    tests: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { input: [[3, 2, 4], 6], expected: [1, 2] },
      { input: [[3, 3], 6], expected: [0, 1] },
    ],
  },
  {
    id: "reverse-string",
    title: "Reverse String",
    difficulty: "Easy",
    tags: ["String", "Two Pointers"],
    acceptance: 78,
    description: "Write a function that reverses a string. Return the reversed string.",
    examples: [{ input: '"hello"', output: '"olleh"' }],
    fnName: "reverseString",
    signature: { params: ["string"], returns: "string" },
    starters: {
      JavaScript: js("reverseString(s)"),
      TypeScript: ts("reverseString(s: string): string"),
      Python: py("reverseString(s)"),
      Java: java("Solution", "public String reverseString(String s)"),
      "C++": cpp("string reverseString(string s)"),
    },
    tests: [
      { input: ["hello"], expected: "olleh" },
      { input: ["DreamVerse"], expected: "esreVmaerD" },
      { input: [""], expected: "" },
    ],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    tags: ["Stack", "String"],
    acceptance: 49,
    description: "Given a string `s` containing just `()[]{}`, determine if the input string is valid.",
    examples: [{ input: '"()[]{}"', output: "true" }, { input: '"(]"', output: "false" }],
    fnName: "isValid",
    signature: { params: ["string"], returns: "bool" },
    starters: {
      JavaScript: js("isValid(s)"),
      TypeScript: ts("isValid(s: string): boolean"),
      Python: py("isValid(s)"),
      Java: java("Solution", "public boolean isValid(String s)"),
      "C++": cpp("bool isValid(string s)"),
    },
    tests: [
      { input: ["()"], expected: true },
      { input: ["()[]{}"], expected: true },
      { input: ["(]"], expected: false },
      { input: ["([)]"], expected: false },
    ],
  },
  {
    id: "fizzbuzz",
    title: "Fizz Buzz",
    difficulty: "Easy",
    tags: ["Math", "String"],
    acceptance: 71,
    description: "Return Fizz/Buzz/FizzBuzz array for 1..n.",
    examples: [{ input: "n = 5", output: '["1","2","Fizz","4","Buzz"]' }],
    fnName: "fizzBuzz",
    signature: { params: ["int"], returns: "string[]" },
    starters: {
      JavaScript: js("fizzBuzz(n)"),
      TypeScript: ts("fizzBuzz(n: number): string[]"),
      Python: py("fizzBuzz(n)"),
      Java: java("Solution", "public List<String> fizzBuzz(int n)"),
      "C++": cpp("vector<string> fizzBuzz(int n)"),
    },
    tests: [
      { input: [3], expected: ["1", "2", "Fizz"] },
      { input: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
    ],
  },
  {
    id: "max-subarray",
    title: "Maximum Subarray",
    difficulty: "Medium",
    tags: ["Array", "DP"],
    acceptance: 51,
    description: "Find the contiguous subarray with the largest sum.",
    examples: [{ input: "[-2,1,-3,4,-1,2,1,-5,4]", output: "6" }],
    fnName: "maxSubArray",
    signature: { params: ["int[]"], returns: "int" },
    starters: {
      JavaScript: js("maxSubArray(nums)"),
      TypeScript: ts("maxSubArray(nums: number[]): number"),
      Python: py("maxSubArray(nums)"),
      Java: java("Solution", "public int maxSubArray(int[] nums)"),
      "C++": cpp("int maxSubArray(vector<int>& nums)"),
    },
    tests: [
      { input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { input: [[1]], expected: 1 },
      { input: [[5, 4, -1, 7, 8]], expected: 23 },
    ],
  },
  {
    id: "binary-search",
    title: "Binary Search",
    difficulty: "Easy",
    tags: ["Array", "Binary Search"],
    acceptance: 60,
    description: "Given a sorted array nums and target, return the index. If not found, return -1.",
    examples: [{ input: "nums=[-1,0,3,5,9,12], target=9", output: "4" }],
    fnName: "search",
    signature: { params: ["int[]", "int"], returns: "int" },
    starters: {
      JavaScript: js("search(nums, target)"),
      TypeScript: ts("search(nums: number[], target: number): number"),
      Python: py("search(nums, target)"),
      Java: java("Solution", "public int search(int[] nums, int target)"),
      "C++": cpp("int search(vector<int>& nums, int target)"),
    },
    tests: [
      { input: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { input: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
    ],
  },
  {
    id: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Medium",
    tags: ["Array", "Sorting"],
    acceptance: 47,
    description: "Given an array of intervals, merge all overlapping intervals.",
    examples: [{ input: "[[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" }],
    fnName: "merge",
    signature: { params: ["int[][]"], returns: "int[][]" },
    starters: {
      JavaScript: js("merge(intervals)"),
      TypeScript: ts("merge(intervals: number[][]): number[][]"),
      Python: py("merge(intervals)"),
      Java: java("Solution", "public int[][] merge(int[][] intervals)"),
      "C++": cpp("vector<vector<int>> merge(vector<vector<int>>& intervals)"),
    },
    tests: [
      { input: [[[1,3],[2,6],[8,10],[15,18]]], expected: [[1,6],[8,10],[15,18]] },
      { input: [[[1,4],[4,5]]], expected: [[1,5]] },
    ],
  },
  {
    id: "trap-rain",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    tags: ["Array", "Two Pointers", "DP"],
    acceptance: 39,
    description: "Compute how much water it can trap after raining.",
    examples: [{ input: "[0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" }],
    fnName: "trap",
    signature: { params: ["int[]"], returns: "int" },
    starters: {
      JavaScript: js("trap(height)"),
      TypeScript: ts("trap(height: number[]): number"),
      Python: py("trap(height)"),
      Java: java("Solution", "public int trap(int[] height)"),
      "C++": cpp("int trap(vector<int>& height)"),
    },
    tests: [
      { input: [[0,1,0,2,1,0,1,3,2,1,2,1]], expected: 6 },
      { input: [[4,2,0,3,2,5]], expected: 9 },
    ],
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    difficulty: "Easy",
    tags: ["Math"],
    acceptance: 55,
    description: "Given an integer x, return true if x is a palindrome, and false otherwise.",
    examples: [{ input: "x = 121", output: "true" }, { input: "x = -121", output: "false" }],
    fnName: "isPalindrome",
    signature: { params: ["int"], returns: "bool" },
    starters: {
      JavaScript: js("isPalindrome(x)"),
      TypeScript: ts("isPalindrome(x: number): boolean"),
      Python: py("isPalindrome(x)"),
      Java: java("Solution", "public boolean isPalindrome(int x)"),
      "C++": cpp("bool isPalindrome(int x)"),
    },
    tests: [
      { input: [121], expected: true },
      { input: [-121], expected: false },
      { input: [10], expected: false },
      { input: [0], expected: true },
    ],
  },
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    acceptance: 62,
    description: "Return true if any value appears at least twice in the array.",
    examples: [{ input: "[1,2,3,1]", output: "true" }],
    fnName: "containsDuplicate",
    signature: { params: ["int[]"], returns: "bool" },
    starters: {
      JavaScript: js("containsDuplicate(nums)"),
      TypeScript: ts("containsDuplicate(nums: number[]): boolean"),
      Python: py("containsDuplicate(nums)"),
      Java: java("Solution", "public boolean containsDuplicate(int[] nums)"),
      "C++": cpp("bool containsDuplicate(vector<int>& nums)"),
    },
    tests: [
      { input: [[1, 2, 3, 1]], expected: true },
      { input: [[1, 2, 3, 4]], expected: false },
    ],
  },
  {
    id: "best-time-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    tags: ["Array", "DP"],
    acceptance: 54,
    description: "Find the maximum profit from a single buy/sell transaction.",
    examples: [{ input: "[7,1,5,3,6,4]", output: "5" }],
    fnName: "maxProfit",
    signature: { params: ["int[]"], returns: "int" },
    starters: {
      JavaScript: js("maxProfit(prices)"),
      TypeScript: ts("maxProfit(prices: number[]): number"),
      Python: py("maxProfit(prices)"),
      Java: java("Solution", "public int maxProfit(int[] prices)"),
      "C++": cpp("int maxProfit(vector<int>& prices)"),
    },
    tests: [
      { input: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { input: [[7, 6, 4, 3, 1]], expected: 0 },
    ],
  },
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "Easy",
    tags: ["DP", "Math"],
    acceptance: 52,
    description: "How many distinct ways to climb to the top taking 1 or 2 steps?",
    examples: [{ input: "n = 3", output: "3" }],
    fnName: "climbStairs",
    signature: { params: ["int"], returns: "int" },
    starters: {
      JavaScript: js("climbStairs(n)"),
      TypeScript: ts("climbStairs(n: number): number"),
      Python: py("climbStairs(n)"),
      Java: java("Solution", "public int climbStairs(int n)"),
      "C++": cpp("int climbStairs(int n)"),
    },
    tests: [
      { input: [2], expected: 2 },
      { input: [3], expected: 3 },
      { input: [5], expected: 8 },
    ],
  },
  {
    id: "single-number",
    title: "Single Number",
    difficulty: "Easy",
    tags: ["Bit Manipulation", "Array"],
    acceptance: 70,
    description: "Every element appears twice except for one. Find that single one.",
    examples: [{ input: "[2,2,1]", output: "1" }],
    fnName: "singleNumber",
    signature: { params: ["int[]"], returns: "int" },
    starters: {
      JavaScript: js("singleNumber(nums)"),
      TypeScript: ts("singleNumber(nums: number[]): number"),
      Python: py("singleNumber(nums)"),
      Java: java("Solution", "public int singleNumber(int[] nums)"),
      "C++": cpp("int singleNumber(vector<int>& nums)"),
    },
    tests: [
      { input: [[2, 2, 1]], expected: 1 },
      { input: [[4, 1, 2, 1, 2]], expected: 4 },
    ],
  },
  {
    id: "longest-substring",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    tags: ["String", "Sliding Window", "Hash Table"],
    acceptance: 35,
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [{ input: '"abcabcbb"', output: "3" }],
    fnName: "lengthOfLongestSubstring",
    signature: { params: ["string"], returns: "int" },
    starters: {
      JavaScript: js("lengthOfLongestSubstring(s)"),
      TypeScript: ts("lengthOfLongestSubstring(s: string): number"),
      Python: py("lengthOfLongestSubstring(s)"),
      Java: java("Solution", "public int lengthOfLongestSubstring(String s)"),
      "C++": cpp("int lengthOfLongestSubstring(string s)"),
    },
    tests: [
      { input: ["abcabcbb"], expected: 3 },
      { input: ["bbbbb"], expected: 1 },
      { input: ["pwwkew"], expected: 3 },
    ],
  },
];
