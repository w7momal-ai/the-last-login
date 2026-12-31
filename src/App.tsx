import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHALLENGE_3_DIALOGUE,
  CHALLENGE_3_DOORS,
  QUESTIONS,
  loadSavedProgress,
  saveProgress,
  type BoyPose,
  type DoorDef,
  type QuestionDef,
  type QuestionOption,
  type QuestionScreenId,
  type RobotExpression,
  type SavedProgress,
  type ScreenId,
} from './game/gameData';
import { gameAudio } from './game/audio';
import { ThreeBackdrop, type SceneMode } from './components/ThreeBackdrop';
import { RobotCharacter } from './components/RobotCharacter';
import { ShadowAI, ShadowEyesMark } from './components/ShadowAI';
import { BoyCharacter } from './components/BoyCharacter';
import {
  AIDoorIcon,
  CastleDoorIcon,
  CoinStackIcon,
  GoldStar,
  MazeDoorIcon,
  TitleLogoLockup,
} from './components/GameIcons';
import {
  AnswerPillButton,
  ChallengeHeader,
  NotchedDarkDialogue,
  NotchedTurquoisePanel,
} from './components/GameUI';

interface FeedbackState {
  isCorrect: boolean;
  title: string;
  body: string;
  selectedOptionId: 'A' | 'B';
}

interface DoorOutcomeState {
  doorId: DoorDef['id'];
  isCorrect: boolean;
  message: string;
}

const QUESTION_SCREEN_IDS: QuestionScreenId[] = [
  'CHALLENGE_1_Q1',
  'CHALLENGE_1_Q2',
  'CHALLENGE_1_Q3',
  'CHALLENGE_2_Q1',
  'CHALLENGE_2_Q2',
];

function isQuestionScreen(screen: ScreenId): screen is QuestionScreenId {
  return QUESTION_SCREEN_IDS.includes(screen as QuestionScreenId);
}

function getSceneMode(screen: ScreenId): SceneMode {
  if (screen === 'TITLE') return 'title';
  if (screen === 'WELCOME') return 'welcome';
  if (
    screen === 'CHALLENGE_1_Q1' ||
    screen === 'CHALLENGE_1_Q2' ||
    screen === 'CHALLENGE_1_Q3'
  ) {
    return 'challenge1';
  }
  if (screen === 'CHALLENGE_2_Q1' || screen === 'CHALLENGE_2_Q2') {
    return 'challenge2';
  }
  if (screen === 'CHALLENGE_3') return 'challenge3';
  if (screen === 'GAME_OVER') return 'gameover';
  return 'victory';
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('TITLE');
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<string, 'A' | 'B'>>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [boyPoseOverride, setBoyPoseOverride] = useState<BoyPose | null>(null);
  const [robotExprOverride, setRobotExprOverride] = useState<RobotExpression | null>(null);
  const [robotShake, setRobotShake] = useState(false);
  const [scoreDelta, setScoreDelta] = useState<number | null>(null);
  const [scoreDeltaKey, setScoreDeltaKey] = useState(0);
  const [doorOutcome, setDoorOutcome] = useState<DoorOutcomeState | null>(null);
  const [boyDoorTarget, setBoyDoorTarget] = useState<'center' | 'left' | 'middle' | 'right'>('center');
  const [coinsClaimed, setCoinsClaimed] = useState(false);
  const [coinBurstActive, setCoinBurstActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [saved, setSaved] = useState<SavedProgress>(() => loadSavedProgress());
  const [c3Scored, setC3Scored] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const clearTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      gameAudio.setMuted(next);
      return next;
    });
  }, []);

  const triggerScoreFloat = useCallback((delta: number) => {
    setScoreDelta(delta);
    setScoreDeltaKey((k) => k + 1);
  }, []);

  const goToScreen = useCallback(
    (next: ScreenId) => {
      clearTimers();
      setFeedback(null);
      setBoyPoseOverride(null);
      setRobotExprOverride(null);
      setRobotShake(false);
      setScoreDelta(null);
      setDoorOutcome(null);
      setBoyDoorTarget('center');
      setScreen(next);
    },
    [clearTimers],
  );

  const handleStart = useCallback(() => {
    gameAudio.unlock();
    gameAudio.playTap();
    goToScreen('WELCOME');
  }, [goToScreen]);

  const handleContinueWelcome = useCallback(() => {
    gameAudio.playTap();
    goToScreen('CHALLENGE_1_Q1');
  }, [goToScreen]);

  const handleSelectOption = useCallback(
    (q: QuestionDef, opt: QuestionOption) => {
      // Strictly prevent double scoring or repeated clicks
      if (feedback || answeredQuestions[q.id]) return;
      gameAudio.unlock();

      const delta = opt.isCorrect ? 1 : -1;
      setAnsweredQuestions((prev) => ({ ...prev, [q.id]: opt.id }));
      setScore((prev) => prev + delta);
      triggerScoreFloat(delta);
      setBoyPoseOverride(opt.boyReactionPose);
      setRobotExprOverride(opt.robotReactionExpression);

      if (opt.isCorrect) {
        gameAudio.playCorrect();
        setRobotShake(true);
        shakeTimerRef.current = window.setTimeout(() => setRobotShake(false), 480);
      } else {
        gameAudio.playWrong();
      }

      setFeedback({
        isCorrect: opt.isCorrect,
        title: opt.feedbackTitle,
        body: opt.feedbackBody,
        selectedOptionId: opt.id,
      });

      transitionTimerRef.current = window.setTimeout(() => {
        if (q.nextScreen === 'LEVEL_1_COMPLETE' || q.nextScreen === 'LEVEL_2_COMPLETE') {
          gameAudio.playLevelComplete();
        }
        goToScreen(q.nextScreen);
      }, 2700);
    },
    [answeredQuestions, feedback, goToScreen, triggerScoreFloat],
  );

  const handleSkipFeedback = useCallback(
    (nextScreen: ScreenId) => {
      gameAudio.playTap();
      if (nextScreen === 'LEVEL_1_COMPLETE' || nextScreen === 'LEVEL_2_COMPLETE') {
        gameAudio.playLevelComplete();
      }
      goToScreen(nextScreen);
    },
    [goToScreen],
  );

  useEffect(() => {
    saveProgress(saved);
  }, [saved]);

  const handleDoorChoice = useCallback(
    (door: DoorDef) => {
      if (doorOutcome) return;
      gameAudio.unlock();

      const delta = door.isCorrect ? 1 : -1;
      if (!c3Scored) {
        setC3Scored(true);
        setScore((prev) => prev + delta);
        triggerScoreFloat(delta);
      }

      setBoyDoorTarget(door.id);
      setDoorOutcome({
        doorId: door.id,
        isCorrect: door.isCorrect,
        message: door.feedbackText,
      });
      setRobotExprOverride(door.isCorrect ? 'shocked' : 'manipulative');
      if (door.isCorrect) {
        setRobotShake(true);
        shakeTimerRef.current = window.setTimeout(() => setRobotShake(false), 500);
      }

      gameAudio.playDoorOpen(door.isCorrect);

      transitionTimerRef.current = window.setTimeout(() => {
        if (door.isCorrect) {
          const finalScore = scoreRef.current;
          setSaved((prev) => ({
            bestScore: Math.max(prev.bestScore, finalScore),
            totalCoins: prev.totalCoins,
            wins: prev.wins + 1,
          }));
          goToScreen('WIN');
        } else {
          goToScreen('GAME_OVER');
        }
      }, 2200);
    },
    [c3Scored, doorOutcome, goToScreen, triggerScoreFloat],
  );

  const earnedCoins = useMemo(() => Math.max(10, (score + 6) * 5), [score]);

  const handleCollectCoins = useCallback(() => {
    if (coinsClaimed) return;
    gameAudio.unlock();
    gameAudio.playCoins();
    setCoinsClaimed(true);
    setCoinBurstActive(true);
    setSaved((prev) => ({
      ...prev,
      totalCoins: prev.totalCoins + earnedCoins,
      bestScore: Math.max(prev.bestScore, score),
    }));
    window.setTimeout(() => setCoinBurstActive(false), 1000);
  }, [coinsClaimed, earnedCoins, score]);

  const handlePlayAgain = useCallback(() => {
    gameAudio.playTap();
    clearTimers();
    setScore(0);
    setAnsweredQuestions({});
    setCoinsClaimed(false);
    setCoinBurstActive(false);
    setC3Scored(false);
    goToScreen('TITLE');
  }, [clearTimers, goToScreen]);

  const handleRetryChallenge3 = useCallback(() => {
    gameAudio.playTap();
    setC3Scored(false);
    goToScreen('CHALLENGE_3');
  }, [goToScreen]);

  const sceneMode = getSceneMode(screen);
  const activeQuestion = isQuestionScreen(screen) ? QUESTIONS[screen] : null;

  const coinBurstParticles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const dist = 54 + (i % 3) * 26;
        return {
          id: i,
          tx: `${Math.round(Math.cos(angle) * dist)}px`,
          ty: `${Math.round(Math.sin(angle) * dist - 20)}px`,
          delay: `${(i % 4) * 40}ms`,
        };
      }),
    [],
  );

  return (
    <div className="flex h-dvh w-full items-center justify-center bg-[#4d4c55] overflow-hidden">
      {/* Portrait mobile-proportioned full game viewport */}
      <main
        className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-[#71707b] shadow-[0_24px_80px_rgba(18,17,26,0.65)] sm:h-[min(100dvh,880px)] sm:rounded-[28px] sm:border sm:border-white/10"
        aria-label="The Last Logic game"
      >
        {/* Persistent Three.js 3D depth backdrop */}
        <ThreeBackdrop mode={sceneMode} />

        {/* Screen 1 — Start / Title Screen (NO boy character per specification) */}
        {screen === 'TITLE' && (
          <section
            key="TITLE"
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col items-center justify-between px-5 pt-6 pb-9"
          >
            <TitleLogoLockup />

            {/* Central Shadow AI + friendly floating Robot + speech bubble */}
            <div className="relative flex w-full flex-1 items-center justify-center my-2">
              <ShadowAI
                variant="full"
                className="anim-float-shadow absolute w-[320px] max-w-[94%] -translate-y-4"
              />

              <div className="relative z-10 flex flex-col items-center translate-y-4">
                <RobotCharacter
                  expression="friendly"
                  pose="full"
                  showGroundShadow
                  className="anim-float-robot w-[178px]"
                />
              </div>

              {/* Speech bubble matching reference placement */}
              <div className="pointer-events-none absolute right-2 top-[28%] z-20 max-w-[148px]">
                <div className="relative rounded-[18px] bg-[#8cb1b4]/90 px-3.5 py-3 text-left shadow-md border border-[#b6d1d3]/55">
                  <p className="font-serif text-[14.5px] leading-[1.28] text-white font-medium">
                    Do You Trust Everything I Tell You?
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2 left-5 h-4 w-4 rotate-45 bg-[#8cb1b4]/90 border-r border-b border-[#b6d1d3]/55"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-20 flex flex-col items-center gap-3 w-full">
              <button
                type="button"
                onClick={handleStart}
                className="game-primary-btn px-10 py-4 text-[18px] uppercase min-w-[238px]"
              >
                TAP TO START
              </button>
              {saved.wins > 0 && (
                <p className="font-dialogue text-[12px] tracking-wide text-white/75">
                  Best Score: {saved.bestScore} · Coins: {saved.totalCoins}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Screen 2 — Welcome To My World */}
        {screen === 'WELCOME' && (
          <section
            key="WELCOME"
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col items-center justify-between px-5 pt-10 pb-8"
          >
            <div className="relative z-20 text-center">
              <h1 className="font-display text-[32px] font-light uppercase tracking-[0.14em] leading-[1.18] text-white drop-shadow-sm">
                WELCOME TO
                <br />
                MY WORLD
              </h1>
              <p className="mt-3 max-w-[320px] mx-auto font-display text-[15px] font-normal tracking-[0.04em] leading-[1.45] text-white/95">
                You have to pass all the challenges to unlock the exit and win.
              </p>
            </div>

            {/* Faint lurking eyes top-left matching reference */}
            <ShadowEyesMark className="absolute left-4 top-[25%] w-[82px]" />

            {/* Mid scene: boy walks in on perspective floor toward portal; robot waves on right */}
            <div className="relative flex w-full flex-1 items-end justify-center pb-8">
              {/* Friendly robot hovering on right */}
              <div className="absolute right-1 bottom-[26%] z-20">
                <RobotCharacter
                  expression="friendly"
                  pose="wave"
                  showGroundShadow
                  className="anim-float-robot w-[124px]"
                />
              </div>

              {/* Teenage boy walking forward into the world */}
              <div className="relative z-10 -translate-x-5">
                <BoyCharacter
                  pose="front"
                  animation="walk-in"
                  alt="Boy walking into the game world"
                  className="h-[195px]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueWelcome}
              className="game-primary-btn relative z-20 px-10 py-4 text-[18px] uppercase min-w-[232px]"
            >
              CONTINUE &gt;
            </button>
          </section>
        )}

        {/* Screens 3-5 — Challenge 1 (Questions 1, 2, 3) */}
        {activeQuestion && activeQuestion.layoutStyle === 'bubble_peek' && (
          <section
            key={activeQuestion.id}
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col justify-between pb-5"
          >
            <ChallengeHeader
              challengeNumber={1}
              questionNumber={activeQuestion.questionNumber}
              totalQuestions={activeQuestion.totalQuestions}
              score={score}
              muted={muted}
              onToggleMute={toggleMute}
              scoreDelta={scoreDelta}
              scoreDeltaKey={scoreDeltaKey}
            />

            {/* Shadow AI + Peeking Robot + TRUST ME Speech Bubble + Boy */}
            <div className="relative flex flex-1 flex-col items-center justify-end px-4 pb-2 overflow-visible">
              {/* Looming shadow AI behind right robot */}
              <ShadowAI
                variant="faint"
                className="anim-float-shadow absolute -right-12 top-[2%] w-[340px]"
              />

              {/* Robot peeking over top-right of speech bubble */}
              <div className="relative z-20 flex w-full justify-end pr-1 -mb-11">
                <RobotCharacter
                  expression={robotExprOverride ?? activeQuestion.initialRobotExpression}
                  pose="peek"
                  shake={robotShake}
                  className="anim-float-robot w-[170px]"
                />
              </div>

              {/* Speech bubble matching Challenge 1 reference */}
              <div className="relative z-10 w-full max-w-[330px] self-end">
                <div className="relative rounded-[38px] border-[5px] border-[#8cb1b4] bg-[#ececec] px-6 py-5 shadow-[0_6px_0_#3a3941,0_12px_20px_rgba(0,0,0,0.22)]">
                  <h2 className="font-comic text-center text-[25px] font-bold tracking-wide text-[#183bb5] mb-2">
                    {activeQuestion.bubbleHeading}
                  </h2>
                  <p className="font-dialogue text-center text-[15.5px] font-semibold leading-[1.38] text-[#183bb5]">
                    {activeQuestion.dialoguePrimary}
                  </p>
                  {/* Bubble tail pointing left toward boy */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-3.5 bottom-7 h-6 w-6 rotate-45 rounded-bl-[4px] border-l-[5px] border-b-[5px] border-[#8cb1b4] bg-[#ececec]"
                  />
                </div>
              </div>

              {/* Teenage boy reacting in bottom-left next to bubble tail */}
              <div className="relative z-20 mt-2 flex w-full items-end justify-between px-1 min-h-[108px]">
                <BoyCharacter
                  pose={boyPoseOverride ?? activeQuestion.initialBoyPose}
                  animation={boyPoseOverride ? 'pop' : 'idle'}
                  alt="Boy reacting to robot question"
                  className="h-[106px]"
                />

                {feedback && (
                  <div
                    role="status"
                    className={`anim-screen-enter ml-2 flex-1 rounded-2xl border-2 px-3.5 py-2.5 text-left shadow-lg ${
                      feedback.isCorrect
                        ? 'border-[#9ee6bf] bg-[#365448]/95 text-white'
                        : 'border-[#f1a7ab] bg-[#5c393d]/95 text-white'
                    }`}
                  >
                    <p className="font-display text-[13px] font-semibold tracking-wide">
                      {feedback.isCorrect ? '+1 · ' : '-1 · '}
                      {feedback.title}
                    </p>
                    <p className="mt-0.5 font-dialogue text-[12px] leading-[1.32] text-white/95">
                      {feedback.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSkipFeedback(activeQuestion.nextScreen)}
                      className="mt-1.5 text-[11px] font-display font-semibold uppercase tracking-wider text-[#efd574] hover:underline"
                    >
                      NEXT &gt;
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Side-by-side layered 3D answer buttons */}
            <div className="relative z-30 grid grid-cols-2 gap-2.5 px-3 pt-1">
              {activeQuestion.options.map((opt) => {
                const state = !feedback
                  ? 'default'
                  : feedback.selectedOptionId === opt.id
                    ? opt.isCorrect
                      ? 'correct'
                      : 'wrong'
                    : 'muted';
                return (
                  <AnswerPillButton
                    key={opt.id}
                    text={opt.text}
                    compact
                    disabled={!!feedback}
                    state={state}
                    onClick={() => handleSelectOption(activeQuestion, opt)}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* Screens 7-8 — Challenge 2 (Questions 1 & 2) */}
        {activeQuestion && activeQuestion.layoutStyle === 'stacked_dark' && (
          <section
            key={activeQuestion.id}
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col justify-between pb-5"
          >
            <ChallengeHeader
              challengeNumber={2}
              questionNumber={activeQuestion.questionNumber}
              totalQuestions={activeQuestion.totalQuestions}
              score={score}
              muted={muted}
              onToggleMute={toggleMute}
              scoreDelta={scoreDelta}
              scoreDeltaKey={scoreDeltaKey}
            />

            {/* Stacked dark dialogue panels */}
            <div className="relative z-20 flex flex-col gap-2.5 px-4 pt-1">
              <NotchedDarkDialogue>
                <p className="whitespace-pre-line text-center font-dialogue text-[15px] font-semibold leading-[1.35] text-white">
                  {activeQuestion.dialoguePrimary}
                </p>
              </NotchedDarkDialogue>

              {activeQuestion.dialogueSecondary && (
                <div className="rounded-[18px] bg-[#42424a] px-4 py-3.5 shadow-md">
                  <p className="font-dialogue text-[14.5px] font-medium leading-[1.38] text-white">
                    {activeQuestion.dialogueSecondary}
                  </p>
                </div>
              )}
            </div>

            {/* Stage area with floating robot, glowing pedestal, and boy */}
            <div className="relative z-20 flex flex-1 items-end justify-between px-4 pb-2 min-h-[160px]">
              {/* Subtle lurking eyes top-right */}
              <ShadowEyesMark className="absolute right-4 top-2 w-[66px]" />

              {/* Boy character on left of circular platform */}
              <BoyCharacter
                pose={boyPoseOverride ?? activeQuestion.initialBoyPose}
                animation={boyPoseOverride ? 'pop' : 'idle'}
                alt="Boy thinking about privacy request"
                className="h-[138px] z-20"
              />

              {/* Waving Robot on right of circular platform */}
              <RobotCharacter
                expression={robotExprOverride ?? activeQuestion.initialRobotExpression}
                pose="wave"
                shake={robotShake}
                showGroundShadow
                className="anim-float-robot w-[142px] z-20"
              />

              {/* Feedback overlay card neatly docked inside stage when answered */}
              {feedback && (
                <div
                  role="status"
                  className={`anim-screen-enter absolute left-4 right-4 bottom-2 z-30 rounded-2xl border-2 px-4 py-3 shadow-xl ${
                    feedback.isCorrect
                      ? 'border-[#9ee6bf] bg-[#365448]/95 text-white'
                      : 'border-[#f1a7ab] bg-[#5c393d]/95 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-[13.5px] font-semibold tracking-wide">
                      {feedback.isCorrect ? '+1 · ' : '-1 · '}
                      {feedback.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSkipFeedback(activeQuestion.nextScreen)}
                      className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#efd574] hover:underline whitespace-nowrap"
                    >
                      NEXT &gt;
                    </button>
                  </div>
                  <p className="mt-0.5 font-dialogue text-[12.5px] leading-[1.32] text-white/95">
                    {feedback.body}
                  </p>
                </div>
              )}
            </div>

            {/* Vertically stacked layered 3D answer buttons */}
            <div className="relative z-30 mx-auto flex w-full max-w-[300px] flex-col gap-3 px-4 pt-2">
              {activeQuestion.options.map((opt) => {
                const state = !feedback
                  ? 'default'
                  : feedback.selectedOptionId === opt.id
                    ? opt.isCorrect
                      ? 'correct'
                      : 'wrong'
                    : 'muted';
                return (
                  <AnswerPillButton
                    key={opt.id}
                    text={opt.text}
                    disabled={!!feedback}
                    state={state}
                    onClick={() => handleSelectOption(activeQuestion, opt)}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* Level 1 & Level 2 Completed Screens */}
        {(screen === 'LEVEL_1_COMPLETE' || screen === 'LEVEL_2_COMPLETE') && (
          <section
            key={screen}
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col items-center justify-center px-5 pb-10 pt-10"
          >
            <ShadowEyesMark className="absolute left-6 top-[23%] w-[78px]" />

            <div className="relative z-20 flex flex-col items-center w-full mt-4">
              {/* Peeking waving robot above notched panel */}
              <div className="relative z-10 -mb-[58px]">
                <RobotCharacter
                  expression="friendly"
                  pose="wave"
                  className="anim-float-robot w-[184px]"
                />
              </div>

              <NotchedTurquoisePanel className="relative z-20">
                <h1 className="font-display text-[36px] font-normal uppercase tracking-[0.08em] leading-[1.16] text-black">
                  {screen === 'LEVEL_1_COMPLETE' ? 'LEVEL 1' : 'LEVEL 2'}
                </h1>
                <p className="mt-1 font-display text-[34px] font-normal uppercase tracking-[0.07em] leading-[1.16] text-black">
                  COMPLETED
                </p>

                {/* Animated 3 yellow stars */}
                <div className="mt-5 flex items-center justify-center gap-3">
                  {[0, 1, 2].map((i) => (
                    <GoldStar
                      key={i}
                      className="anim-star-pop w-11 h-11 drop-shadow-sm"
                      style={{ animationDelay: `${i * 160 + 180}ms` }}
                    />
                  ))}
                </div>

                <p className="mt-3 font-dialogue text-[13px] font-semibold text-black/70">
                  Current Score: {score}
                </p>
              </NotchedTurquoisePanel>

              {/* Celebrating boy tucked playfully to bottom side */}
              <div className="mt-5 flex items-center justify-center gap-4 w-full">
                <BoyCharacter
                  pose={screen === 'LEVEL_1_COMPLETE' ? 'jumping' : 'cheering'}
                  animation="pop"
                  alt="Boy celebrating level completion"
                  className="h-[88px]"
                  showShadow={false}
                />
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playTap();
                    goToScreen(
                      screen === 'LEVEL_1_COMPLETE'
                        ? 'CHALLENGE_2_Q1'
                        : 'CHALLENGE_3',
                    );
                  }}
                  className="game-primary-btn px-9 py-4 text-[18px] uppercase min-w-[180px]"
                >
                  {screen === 'LEVEL_1_COMPLETE' ? 'LEVEL 2' : 'LEVEL 3'}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Challenge 3 — The Final Decision (Three Interactive Doors) */}
        {screen === 'CHALLENGE_3' && (
          <section
            key="CHALLENGE_3"
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col justify-between pb-6"
          >
            <ChallengeHeader
              challengeNumber={3}
              score={score}
              muted={muted}
              onToggleMute={toggleMute}
              scoreDelta={scoreDelta}
              scoreDeltaKey={scoreDeltaKey}
            />

            {/* Tilted sneaky robot peeking over notched dark dialogue */}
            <div className="relative z-20 px-4 pt-2">
              <ShadowEyesMark className="absolute left-4 -top-1 w-[62px]" />

              <div className="relative flex flex-col">
                <div className="relative z-10 -mb-7 -ml-1 self-start">
                  <RobotCharacter
                    expression={robotExprOverride ?? 'persuasive'}
                    pose="tilt"
                    shake={robotShake}
                    className="anim-float-robot w-[92px]"
                  />
                </div>

                <NotchedDarkDialogue className="relative z-20 ml-3">
                  <p className="text-center font-dialogue text-[14px] font-semibold leading-[1.4] text-white">
                    {CHALLENGE_3_DIALOGUE}
                  </p>
                </NotchedDarkDialogue>
              </div>
            </div>

            {/* Three Interactive 3D-hinged Arched Turquoise Doors */}
            <div className="relative z-20 flex flex-col justify-end flex-1 px-3 pb-2">
              <div className="door-stage grid grid-cols-3 gap-3 items-end">
                {CHALLENGE_3_DOORS.map((door) => {
                  const isChosen = doorOutcome?.doorId === door.id;
                  const isOpen = isChosen;
                  const isWinningOpen = isChosen && door.isCorrect;

                  return (
                    <button
                      key={door.id}
                      type="button"
                      disabled={!!doorOutcome}
                      onClick={() => handleDoorChoice(door)}
                      aria-label={`Choose ${door.label}`}
                      className="group relative flex h-[212px] w-full flex-col items-center justify-end focus-visible:outline-none disabled:cursor-default"
                    >
                      {/* Outer arch frame matching reference */}
                      <div
                        className={`relative h-full w-full overflow-hidden rounded-t-[999px] border-2 border-[#d9dbdc] bg-[#46454e] shadow-[0_8px_18px_rgba(20,19,28,0.4)] transition-transform duration-200 ${
                          !doorOutcome
                            ? 'group-hover:-translate-y-1.5 group-hover:border-[#efd574] group-active:translate-y-0.5'
                            : ''
                        }`}
                      >
                        {/* Inside doorway cavity (bright golden-white glow on Castle exit!) */}
                        <div
                          className={`absolute inset-[6px] rounded-t-[999px] transition-opacity duration-500 ${
                            isWinningOpen
                              ? 'bg-gradient-to-b from-[#fffce6] via-[#ffffff] to-[#efd574]/80 shadow-[inset_0_0_28px_rgba(255,248,200,0.95)] opacity-100'
                              : isOpen
                                ? 'bg-[#1c1b24] opacity-100'
                                : 'bg-[#2a2933] opacity-90'
                          }`}
                        />

                        {/* Side trim horizontal line matching reference frame */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-[62px] h-[1.5px] bg-[#d9dbdc]/70"
                        />

                        {/* Hinged turquoise door leaf */}
                        <div
                          className={`door-leaf absolute inset-[7px] rounded-t-[16px] rounded-b-[10px] border-[1.5px] border-[#d9dbdc] bg-[#8cb1b4] flex flex-col items-center pt-5 shadow-md ${
                            isOpen
                              ? door.isCorrect
                                ? 'is-open'
                                : 'is-open-wrong'
                              : 'group-hover:bg-[#99bec2]'
                          }`}
                        >
                          {/* Door symbol */}
                          <div className="transition-transform duration-200 group-hover:scale-110">
                            {door.symbol === 'maze' && <MazeDoorIcon className="w-9 h-9" />}
                            {door.symbol === 'ai' && <AIDoorIcon className="w-9 h-9" />}
                            {door.symbol === 'castle' && <CastleDoorIcon className="w-11 h-9" />}
                          </div>

                          {/* Gold doorknob */}
                          <span
                            aria-hidden="true"
                            className="absolute left-2.5 top-[50%] h-3.5 w-3.5 rounded-full bg-[#efd574] border border-[#b8922b] shadow-sm"
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Boy standing on floor below doors and walking to the selected door */}
              <div className="relative flex h-[116px] w-full items-end justify-center mt-2">
                <div
                  className={`transition-all duration-700 ease-out ${
                    boyDoorTarget === 'left'
                      ? '-translate-x-[122px] -translate-y-7 scale-90'
                      : boyDoorTarget === 'middle'
                        ? 'translate-x-0 -translate-y-7 scale-90'
                        : boyDoorTarget === 'right'
                          ? 'translate-x-[122px] -translate-y-7 scale-90'
                          : 'translate-x-0 translate-y-0 scale-100'
                  }`}
                >
                  <BoyCharacter
                    pose={
                      doorOutcome
                        ? doorOutcome.isCorrect
                          ? 'back'
                          : 'sad_sitting'
                        : 'back'
                    }
                    animation={doorOutcome ? 'pop' : 'idle'}
                    alt="Boy choosing a door"
                    className="h-[104px]"
                  />
                </div>
              </div>

              {/* Subtle feedback banner after choosing door */}
              {doorOutcome && (
                <div
                  role="status"
                  className={`anim-screen-enter mx-auto mt-1 max-w-[340px] rounded-2xl border-2 px-4 py-2.5 text-center shadow-lg ${
                    doorOutcome.isCorrect
                      ? 'border-[#9ee6bf] bg-[#365448]/95 text-white'
                      : 'border-[#f1a7ab] bg-[#5c393d]/95 text-white'
                  }`}
                >
                  <p className="font-dialogue text-[13px] font-semibold leading-[1.35]">
                    {doorOutcome.isCorrect ? '+1 · ' : '-1 · '}
                    {doorOutcome.message}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Final Winning Screen */}
        {screen === 'WIN' && (
          <section
            key="WIN"
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col items-center justify-center px-5 py-8"
          >
            <ShadowEyesMark className="absolute left-5 top-[21%] w-[78px]" />

            <h1 className="font-display text-[30px] font-normal uppercase tracking-[0.09em] text-white mb-4">
              YOU WON !!!
            </h1>

            {/* Peeking happy robot above LEVELS COMPLETED panel */}
            <div className="relative z-10 -mb-[56px]">
              <RobotCharacter
                expression="friendly"
                pose="wave"
                className="anim-float-robot w-[178px]"
              />
            </div>

            <NotchedTurquoisePanel className="relative z-20">
              <h2 className="font-display text-[34px] font-normal uppercase tracking-[0.08em] leading-[1.16] text-black">
                LEVELS
              </h2>
              <p className="mt-1 font-display text-[32px] font-normal uppercase tracking-[0.07em] leading-[1.16] text-black">
                COMPLETED
              </p>

              <div className="mt-5 flex items-center justify-center gap-3">
                {[0, 1, 2].map((i) => (
                  <GoldStar
                    key={i}
                    className="anim-star-pop w-11 h-11 drop-shadow-sm"
                    style={{ animationDelay: `${i * 150 + 160}ms` }}
                  />
                ))}
              </div>

              <p className="mt-3 font-dialogue text-[13px] font-semibold text-black/75">
                Final Score: {score} · Total Coins: {saved.totalCoins}
              </p>
            </NotchedTurquoisePanel>

            {/* Collect Your Coins reward button with burst animation */}
            <div className="relative mt-5 flex items-center justify-center">
              <button
                type="button"
                onClick={handleCollectCoins}
                disabled={coinsClaimed}
                className={`flex items-center gap-2.5 rounded-full border-2 border-[#d9dbdc] px-5 py-2.5 shadow-md transition ${
                  coinsClaimed
                    ? 'bg-[#6da88d] text-white cursor-default'
                    : 'bg-[#8cb1b4] hover:bg-[#99bec2] text-white active:scale-95 cursor-pointer'
                }`}
              >
                <span className="font-display text-[12.5px] font-medium uppercase tracking-[0.08em] leading-[1.2] text-center">
                  {coinsClaimed ? (
                    <>
                      +{earnedCoins} COINS
                      <br />
                      COLLECTED!
                    </>
                  ) : (
                    <>
                      COLLECT YOUR
                      <br />
                      COINS
                    </>
                  )}
                </span>
                <CoinStackIcon className="w-10 h-9" />
              </button>

              {coinBurstActive && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {coinBurstParticles.map((p) => (
                    <span
                      key={p.id}
                      style={
                        {
                          '--tx': p.tx,
                          '--ty': p.ty,
                          animationDelay: p.delay,
                        } as React.CSSProperties
                      }
                      className="anim-coin-burst absolute h-3.5 w-3.5 rounded-full bg-[#efd574] border border-[#a87d1a]"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-center gap-3 w-full">
              <BoyCharacter
                pose="thumbs_up"
                animation="pop"
                alt="Boy celebrating victory"
                className="h-[88px]"
                showShadow={false}
              />
              <button
                type="button"
                onClick={handlePlayAgain}
                className="game-primary-btn px-9 py-4 text-[18px] min-w-[200px]"
              >
                Play Again
              </button>
            </div>
          </section>
        )}

        {/* Game Over Screen */}
        {screen === 'GAME_OVER' && (
          <section
            key="GAME_OVER"
            className="anim-screen-enter relative z-10 flex h-full w-full flex-col items-center justify-center px-5 py-8"
          >
            <ShadowAI
              variant="faint"
              className="anim-float-shadow absolute top-4 w-[280px]"
            />

            <div className="relative z-20 flex flex-col items-center w-full">
              <h1 className="font-display text-[36px] font-normal uppercase tracking-[0.1em] text-white mb-3">
                GAME OVER
              </h1>

              {/* Disappointed boy + smug manipulative robot */}
              <div className="flex items-end justify-center gap-5 mb-4">
                <BoyCharacter
                  pose="sad_sitting"
                  animation="pop"
                  alt="Disappointed boy"
                  className="h-[118px]"
                />
                <RobotCharacter
                  expression="manipulative"
                  pose="full"
                  showGroundShadow
                  className="anim-float-robot w-[112px]"
                />
              </div>

              <NotchedDarkDialogue className="w-full max-w-[336px] text-center">
                <p className="font-dialogue text-[15.5px] font-semibold leading-[1.45] text-white">
                  You trusted the AI without checking. Think again and make your own decision!
                </p>
                <p className="mt-2 font-display text-[13px] tracking-wider text-[#efd574]">
                  Current Score: {score}
                </p>
              </NotchedDarkDialogue>

              <button
                type="button"
                onClick={handleRetryChallenge3}
                className="game-primary-btn mt-6 px-10 py-4 text-[18px] uppercase min-w-[230px]"
              >
                TRY AGAIN
              </button>

              <button
                type="button"
                onClick={handlePlayAgain}
                className="mt-3 font-display text-[13px] tracking-wider text-white/80 underline-offset-4 hover:text-white hover:underline cursor-pointer"
              >
                Restart From Beginning
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
