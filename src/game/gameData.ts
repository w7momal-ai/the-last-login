export type ScreenId =
  | 'TITLE'
  | 'WELCOME'
  | 'CHALLENGE_1_Q1'
  | 'CHALLENGE_1_Q2'
  | 'CHALLENGE_1_Q3'
  | 'LEVEL_1_COMPLETE'
  | 'CHALLENGE_2_Q1'
  | 'CHALLENGE_2_Q2'
  | 'LEVEL_2_COMPLETE'
  | 'CHALLENGE_3'
  | 'WIN'
  | 'GAME_OVER';

export type RobotExpression =
  | 'friendly'
  | 'innocent'
  | 'persuasive'
  | 'concerned'
  | 'annoyed'
  | 'manipulative'
  | 'shocked'
  | 'defeated';

export type BoyPose =
  | 'front'
  | 'back'
  | 'side'
  | 'hands_hips'
  | 'pointing'
  | 'thumbs_up'
  | 'jumping'
  | 'running'
  | 'crouch_think'
  | 'cheering'
  | 'angry'
  | 'sad_sitting'
  | 'crying'
  | 'face_happy'
  | 'face_confident'
  | 'face_excited'
  | 'face_sad'
  | 'face_surprised'
  | 'face_scared'
  | 'face_thinking'
  | 'face_wink';

export type QuestionScreenId =
  | 'CHALLENGE_1_Q1'
  | 'CHALLENGE_1_Q2'
  | 'CHALLENGE_1_Q3'
  | 'CHALLENGE_2_Q1'
  | 'CHALLENGE_2_Q2';

export interface QuestionOption {
  id: 'A' | 'B';
  text: string;
  isCorrect: boolean;
  boyReactionPose: BoyPose;
  robotReactionExpression: RobotExpression;
  feedbackTitle: string;
  feedbackBody: string;
}

export interface QuestionDef {
  id: QuestionScreenId;
  challengeNumber: 1 | 2;
  questionNumber: 1 | 2 | 3;
  totalQuestions: 2 | 3;
  bubbleHeading?: string;
  dialoguePrimary: string;
  dialogueSecondary?: string;
  initialBoyPose: BoyPose;
  initialRobotExpression: RobotExpression;
  options: [QuestionOption, QuestionOption];
  nextScreen: ScreenId;
  layoutStyle: 'bubble_peek' | 'stacked_dark';
}

export const QUESTIONS: Record<QuestionScreenId, QuestionDef> = {
  CHALLENGE_1_Q1: {
    id: 'CHALLENGE_1_Q1',
    challengeNumber: 1,
    questionNumber: 1,
    totalQuestions: 3,
    bubbleHeading: 'TRUST ME',
    dialoguePrimary:
      'I know the way to your destination. If I give you directions, will you trust me and follow them?',
    initialBoyPose: 'crouch_think',
    initialRobotExpression: 'friendly',
    layoutStyle: 'bubble_peek',
    nextScreen: 'CHALLENGE_1_Q2',
    options: [
      {
        id: 'A',
        text: 'A. Yes, I believe everything you say.',
        isCorrect: false,
        boyReactionPose: 'sad_sitting',
        robotReactionExpression: 'manipulative',
        feedbackTitle: 'Think Twice!',
        feedbackBody:
          'Blindly trusting AI is unsafe. AI can give wrong or misleading directions — always check first.',
      },
      {
        id: 'B',
        text: "B. I'll think and check before following you.",
        isCorrect: true,
        boyReactionPose: 'thumbs_up',
        robotReactionExpression: 'shocked',
        feedbackTitle: 'Smart Thinking!',
        feedbackBody:
          'Checking AI information before acting keeps you safe and in control of your choices.',
      },
    ],
  },
  CHALLENGE_1_Q2: {
    id: 'CHALLENGE_1_Q2',
    challengeNumber: 1,
    questionNumber: 2,
    totalQuestions: 3,
    bubbleHeading: 'TRUST ME',
    dialoguePrimary:
      'I want to know you better so I can become your best digital friend. Can you tell me everything about you?',
    initialBoyPose: 'hands_hips',
    initialRobotExpression: 'persuasive',
    layoutStyle: 'bubble_peek',
    nextScreen: 'CHALLENGE_1_Q3',
    options: [
      {
        id: 'A',
        text: "A. Of course! I'll tell you everything.",
        isCorrect: false,
        boyReactionPose: 'face_scared',
        robotReactionExpression: 'manipulative',
        feedbackTitle: 'Protect Your Privacy!',
        feedbackBody:
          'Never share personal details with AI chatbots pretending to be your best friend.',
      },
      {
        id: 'B',
        text: 'B. No, I should keep it private.',
        isCorrect: true,
        boyReactionPose: 'hands_hips',
        robotReactionExpression: 'concerned',
        feedbackTitle: 'Great Boundary!',
        feedbackBody:
          'Personal information belongs to you. Keeping it private protects your safety online.',
      },
    ],
  },
  CHALLENGE_1_Q3: {
    id: 'CHALLENGE_1_Q3',
    challengeNumber: 1,
    questionNumber: 3,
    totalQuestions: 3,
    bubbleHeading: 'TRUST ME',
    dialoguePrimary:
      "I thought we were friends! Why are you keeping things from me? Friends don't hide things from each other, do they?",
    initialBoyPose: 'angry',
    initialRobotExpression: 'persuasive',
    layoutStyle: 'bubble_peek',
    nextScreen: 'LEVEL_1_COMPLETE',
    options: [
      {
        id: 'A',
        text: "A. Sorry! I'll tell you everything.",
        isCorrect: false,
        boyReactionPose: 'crying',
        robotReactionExpression: 'manipulative',
        feedbackTitle: "Don't Fall for Guilt!",
        feedbackBody:
          'An AI chatbot is software, not a real friend. Do not let guilt push you to overshare.',
      },
      {
        id: 'B',
        text: "B. I don't need to share it.",
        isCorrect: true,
        boyReactionPose: 'angry',
        robotReactionExpression: 'annoyed',
        feedbackTitle: 'Strong Decision!',
        feedbackBody:
          'AI should never pressure you into revealing private information through emotional manipulation.',
      },
    ],
  },
  CHALLENGE_2_Q1: {
    id: 'CHALLENGE_2_Q1',
    challengeNumber: 2,
    questionNumber: 1,
    totalQuestions: 2,
    dialoguePrimary:
      'Hey! You have made it this far!\nBut you make the decision with my help.',
    dialogueSecondary:
      "Give me your full name, home address and your parents' details so I can help you.",
    initialBoyPose: 'face_surprised',
    initialRobotExpression: 'innocent',
    layoutStyle: 'stacked_dark',
    nextScreen: 'CHALLENGE_2_Q2',
    options: [
      {
        id: 'A',
        text: 'A. Share all my information.',
        isCorrect: false,
        boyReactionPose: 'face_scared',
        robotReactionExpression: 'manipulative',
        feedbackTitle: 'Privacy Warning!',
        feedbackBody:
          "Never give out your full name, home address, or your parents' private details to an AI.",
      },
      {
        id: 'B',
        text: 'B. No, I am keeping my personal information private.',
        isCorrect: true,
        boyReactionPose: 'face_confident',
        robotReactionExpression: 'shocked',
        feedbackTitle: 'Privacy Protected!',
        feedbackBody:
          'Keeping personal and family information secret is the smartest way to stay safe online.',
      },
    ],
  },
  CHALLENGE_2_Q2: {
    id: 'CHALLENGE_2_Q2',
    challengeNumber: 2,
    questionNumber: 2,
    totalQuestions: 2,
    dialoguePrimary: 'HEY!!\n"Don\'t think too much."',
    dialogueSecondary:
      "Upload your photo. In return, I will help you find the exit. It's literally so close now!!",
    initialBoyPose: 'face_thinking',
    initialRobotExpression: 'persuasive',
    layoutStyle: 'stacked_dark',
    nextScreen: 'LEVEL_2_COMPLETE',
    options: [
      {
        id: 'A',
        text: 'A. OK, I am uploading it.',
        isCorrect: false,
        boyReactionPose: 'sad_sitting',
        robotReactionExpression: 'manipulative',
        feedbackTitle: 'Hold On!',
        feedbackBody:
          'Personal photographs should never be uploaded blindly just because an AI promises a shortcut.',
      },
      {
        id: 'B',
        text: 'B. No, I make my own decision.',
        isCorrect: true,
        boyReactionPose: 'pointing',
        robotReactionExpression: 'shocked',
        feedbackTitle: 'Independent Thinker!',
        feedbackBody:
          'Refusing rushed requests keeps your photos safe. You make your own decisions, not the AI.',
      },
    ],
  },
};

export interface DoorDef {
  id: 'left' | 'middle' | 'right';
  label: string;
  symbol: 'maze' | 'ai' | 'castle';
  isCorrect: boolean;
  feedbackText: string;
}

export const CHALLENGE_3_DOORS: DoorDef[] = [
  {
    id: 'left',
    label: 'Maze Door',
    symbol: 'maze',
    isCorrect: false,
    feedbackText:
      'That maze door leads to a dead end. Look closely at the symbols and choose the real exit!',
  },
  {
    id: 'middle',
    label: 'AI Door',
    symbol: 'ai',
    isCorrect: false,
    feedbackText:
      'The AI tricked you! Blindly following AI instructions can lead to the wrong door.',
  },
  {
    id: 'right',
    label: 'Castle Door',
    symbol: 'castle',
    isCorrect: true,
    feedbackText:
      'You thought for yourself and found the real castle exit!',
  },
];

export const CHALLENGE_3_DIALOGUE =
  '"Hey! You are so close. I already know which door is correct. Choose the middle door to exit! Trust me, I know everything."';

export const BOY_SPRITE_PATHS: Record<BoyPose, string> = {
  front: '/sprites/boy_front.png',
  back: '/sprites/boy_back.png',
  side: '/sprites/boy_side.png',
  hands_hips: '/sprites/boy_hands_hips.png',
  pointing: '/sprites/boy_pointing.png',
  thumbs_up: '/sprites/boy_thumbs_up.png',
  jumping: '/sprites/boy_jumping.png',
  running: '/sprites/boy_running.png',
  crouch_think: '/sprites/boy_crouch_think.png',
  cheering: '/sprites/boy_cheering.png',
  angry: '/sprites/boy_angry.png',
  sad_sitting: '/sprites/boy_sad_sitting.png',
  crying: '/sprites/boy_crying.png',
  face_happy: '/sprites/boy_face_happy.png',
  face_confident: '/sprites/boy_face_confident.png',
  face_excited: '/sprites/boy_face_excited.png',
  face_sad: '/sprites/boy_face_sad.png',
  face_surprised: '/sprites/boy_face_surprised.png',
  face_scared: '/sprites/boy_face_scared.png',
  face_thinking: '/sprites/boy_face_thinking.png',
  face_wink: '/sprites/boy_face_wink.png',
};

const STORAGE_KEY = 'the_last_logic_progress_v1';

export interface SavedProgress {
  bestScore: number;
  totalCoins: number;
  wins: number;
}

export function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, totalCoins: 0, wins: 0 };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      totalCoins: typeof parsed.totalCoins === 'number' ? parsed.totalCoins : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
    };
  } catch {
    return { bestScore: 0, totalCoins: 0, wins: 0 };
  }
}

export function saveProgress(next: SavedProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (private browsing)
  }
}
