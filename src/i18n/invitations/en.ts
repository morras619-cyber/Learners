/** The mascot's invitations in English. DRAFT, see types.ts. */
import type { InvitationLibrary } from "./types";

export const invitationsEn: InvitationLibrary = {
  greetings: {
    middle: [(n) => `${n}, I have something for us`, (n) => `${n}, have a look at this`],
    senior: [(n) => `${n}, here's an idea`, (n) => `${n}, a suggestion for you`],
  },
  other: {
    young: { short: "I'll choose", name: "I'll choose: see all choices" },
    middle: { short: "Something else", name: "Something else: see all choices" },
    senior: { short: "Something else", name: "Something else: see all choices" },
  },
  page: {
    young: { ready: "Your page is ready.", pinned: "You can choose" },
    senior: { ready: "Your page for today.", pinned: "Everything on my page" },
  },
  words: {
    resume: {
      young: [
        {
          hook: "I kept our place for you!",
          purpose: (t) => `Let's go on with ${t}.`,
          action: "Go on",
        },
        {
          hook: "Our page is still open.",
          purpose: (t) => `Carry on with ${t}.`,
          action: "Carry on",
        },
      ],
      middle: [
        {
          hook: "I kept our place.",
          purpose: (t) => `Carry on with ${t}.`,
          action: "Carry on",
        },
        {
          hook: "Your work is just as you left it.",
          purpose: (t) => `Go on with ${t}.`,
          action: "Carry on",
        },
      ],
      senior: [
        {
          hook: "Your work is saved. Would you like to go on?",
          purpose: (t) => `Continue with ${t}.`,
          action: "Continue",
        },
        {
          hook: "You have already made a start.",
          purpose: (t) => `Continue your work on ${t}.`,
          action: "Continue",
        },
      ],
    },
    diagnose: {
      young: [
        {
          hook: "I wonder what you know!",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "Show me how you think!",
          purpose: (t) => `Some questions about ${t}.`,
          action: "Start",
        },
      ],
      middle: [
        {
          hook: "I'm curious how you think about this.",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's find out",
        },
        {
          hook: "What do you already know?",
          purpose: (t) => `Some questions about ${t}.`,
          action: "Start",
        },
      ],
      senior: [
        {
          hook: "I'd like to see how you think.",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Start",
        },
        {
          hook: "What do you already know about this?",
          purpose: (t) => `Some questions about ${t}.`,
          action: "Start",
        },
      ],
    },
    teach: {
      young: [
        {
          hook: "I have something to show you!",
          purpose: (t) => `Let's learn about ${t}.`,
          action: "Show me",
        },
        {
          hook: "Let's look at this together!",
          purpose: (t) => `We learn about ${t}.`,
          action: "Let's go",
        },
      ],
      middle: [
        {
          hook: "Have you ever wondered why this works?",
          purpose: (t) => `Learn about ${t}.`,
          action: "Show me",
        },
        {
          hook: "Let's see how this works.",
          purpose: (t) => `Learn about ${t} with me.`,
          action: "Let's learn",
        },
      ],
      senior: [
        {
          hook: "Know why it works, and it becomes your own.",
          purpose: (t) => `Learn about ${t}.`,
          action: "Start learning",
        },
        {
          hook: "Let's take this apart.",
          purpose: (t) => `Work through ${t}.`,
          action: "Start learning",
        },
      ],
    },
    independent_check: {
      young: [
        {
          hook: "Now it is your turn!",
          purpose: (t) => `Try on your own: ${t}.`,
          action: "I'll try",
        },
        {
          hook: "I'd love to see you try!",
          purpose: (t) => `Some questions for you: ${t}.`,
          action: "I'll try",
        },
      ],
      middle: [
        {
          hook: "This time you lead.",
          purpose: (t) => `Try ${t} on your own.`,
          action: "I'll try",
        },
        {
          hook: "How would you do this by yourself?",
          purpose: (t) => `Questions about ${t}, on your own.`,
          action: "I'll try",
        },
      ],
      senior: [
        {
          hook: "Now it's your turn to do the thinking.",
          purpose: (t) => `Questions about ${t}, on your own.`,
          action: "I'll try it",
        },
        {
          hook: "Try it your own way.",
          purpose: (t) => `Work on ${t} on your own.`,
          action: "I'll try it",
        },
      ],
    },
    retention_check: {
      young: [
        {
          hook: "Do you still remember this one?",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "I wonder what you still remember!",
          purpose: (t) => `We look at ${t} again.`,
          action: "Let's see",
        },
      ],
      middle: [
        {
          hook: "What do you still remember?",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "Did this stay in your head?",
          purpose: (t) => `Think back to ${t}.`,
          action: "Let's see",
        },
      ],
      senior: [
        {
          hook: "What do you still remember?",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "What comes to mind when you think back?",
          purpose: (t) => `Think back to ${t}.`,
          action: "Let's see",
        },
      ],
    },
    transfer_check: {
      young: [
        {
          hook: "Here is something a bit different!",
          purpose: (_, s) => `New questions in ${s}.`,
          action: "I'll try",
        },
        {
          hook: "What would you do here?",
          purpose: (_, s) => `Something new in ${s}.`,
          action: "I'll try",
        },
      ],
      middle: [
        {
          hook: "This one looks different.",
          purpose: (_, s) => `Questions that may look different, in ${s}.`,
          action: "I'll try",
        },
        {
          hook: "Where do you begin when a question looks new?",
          purpose: (_, s) => `Try something new in ${s}.`,
          action: "I'll try",
        },
      ],
      senior: [
        {
          hook: "Where would you begin with this?",
          purpose: (_, s) => `Questions in ${s} to think through yourself.`,
          action: "I'll try it",
        },
        {
          hook: "Can you use what you know in a new place?",
          purpose: (_, s) => `Questions in a new situation, in ${s}.`,
          action: "I'll try it",
        },
      ],
    },
    practice: {
      young: [
        {
          hook: "Will you try some with me?",
          purpose: (t) => `Practise ${t}.`,
          action: "Practise",
        },
        {
          hook: "Let's do some together!",
          purpose: (t) => `We practise ${t}.`,
          action: "Let's practise",
        },
      ],
      middle: [
        {
          hook: "Shall we practise a little together?",
          purpose: (t) => `Practise ${t}.`,
          action: "Practise",
        },
        {
          hook: "Want to try a few?",
          purpose: (t) => `A round of practice on ${t}.`,
          action: "Practise",
        },
      ],
      senior: [
        {
          hook: "Want to work at your own pace?",
          purpose: (t) => `Some questions on ${t}.`,
          action: "Practise",
        },
        {
          hook: "Try out your own way of doing it.",
          purpose: (t) => `A round of practice on ${t}.`,
          action: "Practise",
        },
      ],
    },
    test_preparation: {
      young: [
        {
          hook: "Let's get ready together!",
          purpose: (t, s) => `For your ${s} test: ${t}.`,
          short: (s) => `Your test: ${s}.`,
          action: "Let's practise",
        },
        {
          hook: "I can help you prepare!",
          purpose: (t, s) => `Your ${s} test: ${t}.`,
          short: (s) => `Your test: ${s}.`,
          action: "Let's practise",
        },
      ],
      middle: [
        {
          hook: "There's a test on your calendar.",
          purpose: (t, s) => `For your ${s} test: ${t}.`,
          action: "Let's practise",
        },
        {
          hook: "Let's get ready, one topic at a time.",
          purpose: (t, s) => `For your ${s} test: practise ${t}.`,
          action: "Let's practise",
        },
      ],
      senior: [
        {
          hook: "There is a test on your calendar.",
          purpose: (t, s) => `Prepare for ${s}: ${t}.`,
          action: "Prepare",
        },
        {
          hook: "Prepare one topic at a time.",
          purpose: (t, s) => `For your ${s} test: ${t}.`,
          action: "Prepare",
        },
      ],
    },
    explore: {
      young: [
        {
          hook: "I wonder what is in here!",
          purpose: (t) => `Let's look at ${t}.`,
          action: "Let's look",
        },
        {
          hook: "Come and look with me!",
          purpose: (t) => `This is about ${t}.`,
          action: "Let's look",
        },
      ],
      middle: [
        {
          hook: "What will you notice first?",
          purpose: (t) => `Have a look at ${t}.`,
          action: "Let's look",
        },
        {
          hook: "Do you feel like finding something out?",
          purpose: (t) => `Explore ${t}.`,
          action: "Let's explore",
        },
      ],
      senior: [
        {
          hook: "Are you curious what this is about?",
          purpose: (t) => `Have a look at ${t}.`,
          action: "Take a look",
        },
        {
          hook: "What catches your attention here?",
          purpose: (t) => `Explore ${t} at your own pace.`,
          action: "Explore",
        },
      ],
    },
  },
};
