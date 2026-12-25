/** The mascot's invitations in English. DRAFT, see types.ts. */
import type { InvitationLibrary } from "./types";

export const invitationsEn: InvitationLibrary = {
  greetings: {
    young: [(n) => `${n}, come and see!`, (n) => `${n}, look here!`],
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
          hook: "I kept our place. Shall we see what comes next?",
          purpose: (t) => `Carry on where you stopped: ${t}.`,
          action: "Carry on",
        },
        {
          hook: "Your work is just as you left it.",
          purpose: (t) => `Go on with ${t} from where you stopped.`,
          action: "Carry on",
        },
      ],
      senior: [
        {
          hook: "Your work on this is saved. Would you like to go on?",
          purpose: (t) => `Continue with ${t} from where you stopped.`,
          action: "Continue",
        },
        {
          hook: "You have already made a start. Where does it lead?",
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
          purpose: (t) => `A few questions about ${t}, so I know what to show you next.`,
          action: "Let's find out",
        },
        {
          hook: "What do you already know? Let's find out together.",
          purpose: (t) => `A few questions about ${t}. Just show me what you think.`,
          action: "Start",
        },
      ],
      senior: [
        {
          hook: "Before we plan anything, I'd like to see how you think.",
          purpose: (t) => `A few questions about ${t}, to decide what comes next.`,
          action: "Start",
        },
        {
          hook: "What do you already know about this? Let's take a look.",
          purpose: (t) => `A few questions about ${t}, in your own way.`,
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
          purpose: (t) => `We go through ${t} step by step.`,
          action: "Show me",
        },
        {
          hook: "Let's see how this works, one step at a time.",
          purpose: (t) => `Learn about ${t} with me.`,
          action: "Let's learn",
        },
      ],
      senior: [
        {
          hook: "When you know why a method works, it becomes your own.",
          purpose: (t) => `Learn about ${t}, one step at a time.`,
          action: "Start learning",
        },
        {
          hook: "Let's take this apart and see how it works.",
          purpose: (t) => `Work through ${t} with explanations.`,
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
          hook: "This time you lead and I watch quietly.",
          purpose: (t) => `A few questions to try on your own: ${t}.`,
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
          hook: "How far can you take this by yourself?",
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
          hook: "We did this a while ago. What do you still remember?",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "Some things stay in your head. Is this one of them?",
          purpose: (t) => `See what you still remember about ${t}.`,
          action: "Let's see",
        },
      ],
      senior: [
        {
          hook: "Some time has passed. How much of this has stayed with you?",
          purpose: (t) => `A few questions about ${t}.`,
          action: "Let's see",
        },
        {
          hook: "What you remember later shows what has really stayed with you.",
          purpose: (t) => `See what you still remember about ${t}.`,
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
          hook: "This one looks different. What would you do with it?",
          purpose: (_, s) => `New kinds of questions in ${s}.`,
          action: "I'll try",
        },
        {
          hook: "How do you begin with something you have not seen before?",
          purpose: (_, s) => `Try something new in ${s}.`,
          action: "I'll try",
        },
      ],
      senior: [
        {
          hook: "You have not met this kind of question before. Where would you begin?",
          purpose: (_, s) => `Unfamiliar questions in ${s} to think through yourself.`,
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
          purpose: (t) => `Practise ${t} with a few questions.`,
          action: "Practise",
        },
        {
          hook: "Trying is how we find out. Want to try a few?",
          purpose: (t) => `A round of practice on ${t}.`,
          action: "Practise",
        },
      ],
      senior: [
        {
          hook: "Want to work on this at your own pace?",
          purpose: (t) => `Work through some questions on ${t}.`,
          action: "Practise",
        },
        {
          hook: "Here you can try out your own way of doing it.",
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
          action: "Let's practise",
        },
        {
          hook: "I can help you get ready!",
          purpose: (t, s) => `Your ${s} test is coming: ${t}.`,
          action: "Let's practise",
        },
      ],
      middle: [
        {
          hook: "There's a test on your calendar. Shall we get ready together?",
          purpose: (t, s) => `For your ${s} test: practise ${t}.`,
          action: "Let's practise",
        },
        {
          hook: "One topic at a time is a good way to get ready.",
          purpose: (t, s) => `One topic for your ${s} test: ${t}.`,
          action: "Let's practise",
        },
      ],
      senior: [
        {
          hook: "You have a test on your calendar. Where would you like to start?",
          purpose: (t, s) => `Prepare for your ${s} test: ${t}.`,
          action: "Prepare",
        },
        {
          hook: "One topic at a time is a good way to prepare.",
          purpose: (t, s) => `For your ${s} test, work on ${t}.`,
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
          hook: "I wonder what you will notice first in here.",
          purpose: (t) => `Have a look at ${t}.`,
          action: "Let's look",
        },
        {
          hook: "Do you feel like finding something out?",
          purpose: (t) => `Explore ${t} and see what you think.`,
          action: "Let's explore",
        },
      ],
      senior: [
        {
          hook: "Are you curious what this topic is about?",
          purpose: (t) => `Have a look at ${t}. No preparation needed.`,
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
