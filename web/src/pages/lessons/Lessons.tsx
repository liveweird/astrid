import { Alert, Badge, Box, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { IconAlertCircle, IconArrowRight, IconBookmark } from "@tabler/icons-react";
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  ApiError, loadPracticeContext, loadPracticeReviewContext, startDevelopmentSession,
} from "../../api/client";
import type { PracticeProfile, PracticeReviewContext } from "../../api/models";
import themeClasses from "../../theme.module.css";
import { outboxEntry, PracticeCatalogError, practiceError } from "../practice/practiceOperations";
import {
  EXISTING_PRACTICE_PROFILES, MODULE_ONE_PROFILES, VOCABULARY_P1_PROFILES, VOCABULARY_P2_PROFILES,
  VOCABULARY_P3_PROFILES,
  preparePracticeCreation, profileKey,
} from "../practice/practiceProfiles";
import {
  PracticePersistenceError, savedPractice, saveRunWithCreation, type SavedPractice,
} from "../practice/practiceRecovery";
import classes from "./Lessons.module.css";

type LessonKind = "Grammar" | "Vocabulary" | "Combined";

const LESSON_KINDS: Record<string, LessonKind> = {
  "module-one-singular": "Grammar",
  "module-one-groups": "Grammar",
  "module-one-er": "Grammar",
  "module-one-things": "Grammar",
  "module-one-present": "Grammar",
  "module-one-order": "Grammar",
  "module-one-possession": "Grammar",
  "module-one-reading-words": "Vocabulary",
  "module-one-personal": "Combined",
  "module-one-ability": "Grammar",
  "module-one-volition": "Combined",
  "module-one-obligation": "Combined",
  "module-one-permission": "Combined",
  "module-one-circumstances": "Grammar",
  "module-one-questions": "Grammar",
};

function startError(error: unknown) {
  if (error instanceof ApiError || error instanceof PracticeCatalogError || error instanceof PracticePersistenceError) {
    return practiceError(error);
  }
  return "Practice could not reach the learning server. No new practice was started.";
}

function validateReviewContext(context: PracticeReviewContext) {
  if (!context.ownerSessionId || !Number.isSafeInteger(context.sessionExpiresAt) || context.sessionExpiresAt <= 0 ||
    context.focusId !== "cumulative-review" ||
    context.planRevision !== "cumulative-review-3" || !Number.isSafeInteger(context.itemCount) ||
    context.itemCount < 0 || context.itemCount > 8 || !Number.isSafeInteger(context.sourceLessonCount) ||
    context.sourceLessonCount < 0) {
    throw new PracticeCatalogError("The mixed review preparation is unavailable or unsupported.");
  }
  return context;
}

function freshSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0]! & 0x7fffffff;
}

function SavedRunChoice({ profile, resumeId, busy, onCancel, onStart, choiceRef }: {
  profile: PracticeProfile;
  resumeId: string;
  busy: boolean;
  onCancel: () => void;
  onStart: (profile: PracticeProfile) => void;
  choiceRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <Alert ref={choiceRef} tabIndex={-1} color="orange" title="Choose what to do with saved practice"
      className={classes.savedRunChoice}>
      <Text size="sm">
        Resume the saved run, or start {profile.title} as a separate new run. The saved run will remain available.
      </Text>
      <Group mt="sm" className={classes.choiceActions}>
        <Button component={RouterLink} to={`/practice?session=${encodeURIComponent(resumeId)}`}>
          Resume saved practice
        </Button>
        <Button variant="light" loading={busy} onClick={() => onStart(profile)}>Start new practice</Button>
        <Button variant="default" disabled={busy} onClick={onCancel}>Cancel</Button>
      </Group>
    </Alert>
  );
}

function ProfileRow({ profile, number, kind, busy, pending, resumeId, choiceRef, onCancel, onStart, onStartNew }: {
  profile: PracticeProfile;
  number?: number;
  kind: LessonKind;
  busy: boolean;
  pending: boolean;
  resumeId: string | null;
  choiceRef: RefObject<HTMLDivElement | null>;
  onCancel: () => void;
  onStart: (profile: PracticeProfile, trigger: HTMLButtonElement) => void;
  onStartNew: (profile: PracticeProfile) => void;
}) {
  return (
    <Box component="li" id={`lesson-${profile.focusId}`} tabIndex={-1} className={classes.lessonRow}>
      {number && <Text className={classes.lessonNumber} aria-hidden="true">{String(number).padStart(2, "0")}</Text>}
      <Box className={classes.lessonBody}>
        <Group gap="xs" align="center" className={classes.lessonHeading}>
          <Title order={3} size="h3">{profile.title}</Title>
          <Badge color="gray" variant="light">{kind}</Badge>
        </Group>
        <Text c="dimmed" size="sm" mt={4}>{profile.description}</Text>
        <Text c="dimmed" size="xs" mt={4}>{profile.itemCount} parts</Text>
      </Box>
      <Button variant="subtle" rightSection={<IconArrowRight size={16} aria-hidden="true" />}
        aria-label={`Start ${profile.title}`} disabled={busy} onClick={(event) => onStart(profile, event.currentTarget)}>
        Start
      </Button>
      {pending && resumeId && (
        <SavedRunChoice profile={profile} resumeId={resumeId} busy={busy} onCancel={onCancel}
          onStart={onStartNew} choiceRef={choiceRef} />
      )}
    </Box>
  );
}

function ReviewRow({ profile, busy, pending, resumeId, choiceRef, onCancel, onStart, onStartNew }: {
  profile: (typeof EXISTING_PRACTICE_PROFILES)[number];
  busy: boolean;
  pending: boolean;
  resumeId: string | null;
  choiceRef: RefObject<HTMLDivElement | null>;
  onCancel: () => void;
  onStart: (profile: PracticeProfile, trigger: HTMLButtonElement) => void;
  onStartNew: (profile: PracticeProfile) => void;
}) {
  const kind: LessonKind = profile.focusId === "reading-basics" ? "Combined" : "Grammar";
  return <ProfileRow profile={profile} kind={kind} busy={busy} pending={pending} resumeId={resumeId}
    choiceRef={choiceRef} onCancel={onCancel} onStart={onStart} onStartNew={onStartNew} />;
}

function LessonsHeader({ saved }: { saved: SavedPractice | null }) {
  return (
    <Box component="header" className={classes.pageHeader}>
      <Title order={1}>Learn Danish</Title>
      <Text c="dimmed" mt="xs" className={classes.intro}>
        Learn to read and write Danish through short, guided lessons.
      </Text>
      {saved ? (
        <Paper withBorder p="md" mt="lg" className={classes.resumePanel}>
          <Group justify="space-between" align="center" className={classes.resumeLayout}>
            <Group gap="sm" wrap="nowrap">
              <IconBookmark size={20} aria-hidden="true" className={classes.resumeIcon} />
              <Box>
                <Text fw={650}>{saved.completed ? "Your last result is saved" : "Continue where you left off"}</Text>
                <Text size="sm" c="dimmed">
                  {saved.completed
                    ? "Review your result and choose any available follow-up actions."
                    : "Your exact practice run is saved and ready to continue."}
                </Text>
              </Box>
            </Group>
            <Button component={RouterLink} to={`/practice?session=${encodeURIComponent(saved.practiceSessionId)}`}>
              {saved.completed ? "View saved result" : "Resume saved practice"}
            </Button>
          </Group>
        </Paper>
      ) : (
        <Button mt="md" component={RouterLink} to="/#lesson-module-one-singular"
          rightSection={<IconArrowRight size={16} aria-hidden="true" />}>
          Go to lesson 1
        </Button>
      )}
    </Box>
  );
}

function CourseOutline() {
  return (
    <Box component="aside" className={classes.outlineColumn}>
      <Paper component="nav" aria-label="Course outline" withBorder p="sm" className={classes.courseOutline}>
        <Text fw={650} size="sm" mb={4}>On this page</Text>
        <Box component="ul" className={classes.outlineList}>
          <li><RouterLink to="/#course-first-steps">First steps <span>15</span></RouterLink></li>
          <li><RouterLink to="/#course-work-and-study">Work and study <span>5</span></RouterLink></li>
          <li><RouterLink to="/#course-food-and-shopping">Food and shopping <span>6</span></RouterLink></li>
          <li><RouterLink to="/#course-places-and-journeys">Places and journeys <span>6</span></RouterLink></li>
          <li><RouterLink to="/#review">Review <span>3</span></RouterLink></li>
        </Box>
      </Paper>
    </Box>
  );
}

function useSavedPractice() {
  const [saved, setSaved] = useState(savedPractice);
  useEffect(() => {
    const refresh = () => setSaved(savedPractice());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  return [saved, setSaved] as const;
}

export default function Lessons() {
  const navigate = useNavigate();
  const [saved, setSaved] = useSavedPractice();
  const resumeId = saved?.practiceSessionId ?? null;
  const [pending, setPending] = useState<PracticeProfile | null>(null);
  const [pendingReview, setPendingReview] = useState(false);
  const [reviewContext, setReviewContext] = useState<PracticeReviewContext | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);
  const savedChoiceRef = useRef<HTMLDivElement>(null);
  const pendingTriggerRef = useRef<HTMLButtonElement>(null);
  const reviewStatusRef = useRef<HTMLDivElement>(null);
  const generationRef = useRef(0);
  useEffect(() => () => { generationRef.current += 1; }, []);
  useEffect(() => { if (reviewContext) reviewStatusRef.current?.focus(); }, [reviewContext]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => { if (pending || pendingReview) savedChoiceRef.current?.focus(); }, [pending, pendingReview]);

  const choose = (profile: PracticeProfile, trigger: HTMLButtonElement) => {
    setError("");
    setPendingReview(false);
    const currentSaved = savedPractice();
    setSaved(currentSaved);
    if (currentSaved && !currentSaved.completed) {
      pendingTriggerRef.current = trigger;
      setPending(profile);
    }
    else void start(profile);
  };
  const prepareReview = async () => {
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    setPending(null);
    setPendingReview(false);
    setBusy(true);
    setError("");
    try {
      await startDevelopmentSession();
      const prepared = validateReviewContext(await loadPracticeReviewContext());
      if (generation === generationRef.current) setReviewContext(prepared);
    } catch (caught) {
      if (generation === generationRef.current) {
        setReviewContext(null);
        setError(startError(caught));
      }
    } finally {
      if (generation === generationRef.current) setBusy(false);
    }
  };
  const chooseReview = (event: MouseEvent<HTMLButtonElement>) => {
    setError("");
    setPending(null);
    const currentSaved = savedPractice();
    setSaved(currentSaved);
    if (currentSaved && !currentSaved.completed) {
      pendingTriggerRef.current = event.currentTarget;
      setPendingReview(true);
    }
    else void startReview();
  };
  const startReview = async () => {
    const prepared = reviewContext;
    if (!prepared || prepared.itemCount === 0) return;
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    setPending(null);
    setPendingReview(false);
    setBusy(true);
    setError("");
    try {
      // Both reads are deliberately fresh. The review may have changed after preparation, and
      // creation must remain bound to the same current browser owner.
      const [ownerContext, currentReview] = await Promise.all([
        loadPracticeContext(), loadPracticeReviewContext(),
      ]);
      if (generation !== generationRef.current) return;
      const current = validateReviewContext(currentReview);
      if (ownerContext.ownerSessionId !== prepared.ownerSessionId || current.ownerSessionId !== prepared.ownerSessionId) {
        setReviewContext(null);
        throw new PracticeCatalogError("This mixed review preparation expired. Prepare it again for this browser session.");
      }
      if (current.itemCount === 0) {
        setReviewContext(current);
        throw new PracticeCatalogError("There is no introduced material to review yet. Start a lesson first.");
      }
      const practiceSessionId = crypto.randomUUID();
      const request = {
        practiceSessionId,
        focusId: "cumulative-review" as const,
        planRevision: "cumulative-review-3" as const,
        seed: freshSeed(),
      };
      const recovery = { ownerSessionId: current.ownerSessionId, ...request };
      const creation = outboxEntry(recovery, "creation", practiceSessionId, request);
      saveRunWithCreation(recovery, creation);
      if (generation !== generationRef.current) return;
      navigate(`/practice?session=${encodeURIComponent(practiceSessionId)}`);
    } catch (caught) {
      if (generation === generationRef.current) setError(startError(caught));
    } finally {
      if (generation === generationRef.current) setBusy(false);
    }
  };
  const start = async (profile: PracticeProfile) => {
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    setPending(null);
    setBusy(true);
    setError("");
    try {
      const { recovery, creation } = await preparePracticeCreation(profileKey(profile));
      if (generation !== generationRef.current) return;
      saveRunWithCreation(recovery, creation);
      navigate(`/practice?session=${encodeURIComponent(recovery.practiceSessionId)}`);
    } catch (caught) {
      if (generation === generationRef.current) setError(startError(caught));
    } finally {
      if (generation === generationRef.current) setBusy(false);
    }
  };

  const cancelSavedChoice = () => {
    setPending(null);
    setPendingReview(false);
    queueMicrotask(() => pendingTriggerRef.current?.focus());
  };
  const rowProps = (profile: PracticeProfile) => ({
    busy,
    pending: pending?.focusId === profile.focusId,
    resumeId,
    choiceRef: savedChoiceRef,
    onCancel: cancelSavedChoice,
    onStart: choose,
    onStartNew: start,
  });

  return (
    <Stack gap="xl" className={`${themeClasses.playground} ${themeClasses.lessons} ${classes.page}`}>
      <LessonsHeader saved={saved} />

      {error && <Alert ref={errorRef} tabIndex={-1} icon={<IconAlertCircle size={18} />} color="red" role="alert">{error}</Alert>}

      <Box className={classes.courseLayout}>
        <CourseOutline />

        <Stack gap={48} className={classes.courseContent}>
          <Box component="section" aria-labelledby="course-first-steps">
            <Box className={classes.sectionHeader}>
              <Title id="course-first-steps" tabIndex={-1} order={2} size="h2">Module 1: First steps</Title>
              <Text c="dimmed" size="sm">Core sentence patterns, present forms and everyday building blocks.</Text>
            </Box>
            <Stack component="ol" className={classes.lessonList} gap={0}>
              {MODULE_ONE_PROFILES.map((profile, index) => (
                <ProfileRow key={profileKey(profile)} profile={profile} number={index + 1}
                  kind={LESSON_KINDS[profile.focusId] ?? "Combined"} {...rowProps(profile)} />
              ))}
            </Stack>
          </Box>

          <Box component="section" aria-labelledby="course-work-and-study">
            <Box className={classes.sectionHeader}>
              <Title id="course-work-and-study" tabIndex={-1} order={2} size="h2">A day of work and study</Title>
              <Text c="dimmed" size="sm">Words, short routines and supplied statements for a typical day.</Text>
            </Box>
            <Stack component="ol" className={classes.lessonList} gap={0}>
              {VOCABULARY_P1_PROFILES.map((profile, index) => (
                <ProfileRow key={profileKey(profile)} profile={profile} number={index + 1}
                  kind="Vocabulary" {...rowProps(profile)} />
              ))}
            </Stack>
          </Box>

          <Box component="section" aria-labelledby="course-food-and-shopping">
            <Box className={classes.sectionHeader}>
              <Title id="course-food-and-shopping" tabIndex={-1} order={2} size="h2">Food, cafés and shopping</Title>
              <Text c="dimmed" size="sm">Food, drink, buying and polite requests in everyday situations.</Text>
            </Box>
            <Stack component="ol" className={classes.lessonList} gap={0}>
              {VOCABULARY_P2_PROFILES.map((profile, index) => (
                <ProfileRow key={profileKey(profile)} profile={profile} number={index + 1}
                  kind="Vocabulary" {...rowProps(profile)} />
              ))}
            </Stack>
          </Box>

          <Box component="section" aria-labelledby="course-places-and-journeys">
            <Box className={classes.sectionHeader}>
              <Title id="course-places-and-journeys" tabIndex={-1} order={2} size="h2">Places and journeys</Title>
              <Text c="dimmed" size="sm">Travel, destination and location language for common journeys.</Text>
            </Box>
            <Stack component="ol" className={classes.lessonList} gap={0}>
              {VOCABULARY_P3_PROFILES.map((profile, index) => (
                <ProfileRow key={profileKey(profile)} profile={profile} number={index + 1}
                  kind="Vocabulary" {...rowProps(profile)} />
              ))}
            </Stack>
          </Box>

          <Box component="section" aria-labelledby="review" className={classes.reviewSection}>
            <Box className={classes.sectionHeader}>
              <Title id="review" tabIndex={-1} order={2} size="h2">Review</Title>
              <Text c="dimmed" size="sm">
                Practise familiar words, sentence order, verb forms and articles in focused sets.
              </Text>
            </Box>
            <Paper component="article" withBorder p="md" mb="xs" className={classes.mixedReview}>
              <Stack gap="sm">
                <Box>
                  <Group gap="xs" align="center" className={classes.lessonHeading}>
                    <Title order={3} size="h3">Mixed review from your lessons</Title>
                    <Badge color="red" variant="light">Combined</Badge>
                  </Group>
                  <Text c="dimmed" size="sm" mt={4}>
                    Prepare a short mix from material introduced in this browser session.
                  </Text>
                </Box>
                {!reviewContext && <Box><Button loading={busy} onClick={() => void prepareReview()}>
                  Prepare mixed review
                </Button></Box>}
                {reviewContext && reviewContext.itemCount === 0 && (
                  <Stack gap="xs">
                    <Alert ref={reviewStatusRef} tabIndex={-1} color="blue" title="No introduced material yet">
                      Open and save a lesson’s teaching first. Introduced material from this browser session will then become available here.
                    </Alert>
                    <Box><Button variant="default" disabled={busy} onClick={() => void prepareReview()}>Refresh preparation</Button></Box>
                  </Stack>
                )}
                {reviewContext && reviewContext.itemCount > 0 && (
                  <Stack ref={reviewStatusRef} tabIndex={-1} role="status" gap="xs">
                    <Text fw={650}>{reviewContext.itemCount} {reviewContext.itemCount === 1 ? "activity" : "activities"} ready</Text>
                    <Text size="sm" c="dimmed">
                      {reviewContext.sourceLessonCount} eligible {reviewContext.sourceLessonCount === 1 ? "lesson" : "lessons"} contributed to the available pool.
                    </Text>
                    {reviewContext.itemCount < 8 && (
                      <Text size="sm" c="dimmed">This review is shorter because only {reviewContext.itemCount} eligible {reviewContext.itemCount === 1 ? "item is" : "items are"} available.</Text>
                    )}
                    <Text size="xs" c="dimmed">
                      Prepared for this browser session until <time dateTime={new Date(reviewContext.sessionExpiresAt).toISOString()}>{new Date(reviewContext.sessionExpiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>.
                    </Text>
                    <Group className={classes.choiceActions}>
                      <Button loading={busy} onClick={chooseReview}>Start mixed review</Button>
                      <Button variant="default" disabled={busy} onClick={() => void prepareReview()}>Refresh preparation</Button>
                    </Group>
                  </Stack>
                )}
                {pendingReview && resumeId && (
                  <Alert ref={savedChoiceRef} tabIndex={-1} color="orange" title="Choose what to do with saved practice">
                    <Text size="sm">Resume the saved run, or start this mixed review as a separate run.</Text>
                    <Group mt="sm" className={classes.choiceActions}>
                      <Button component={RouterLink} to={`/practice?session=${encodeURIComponent(resumeId)}`}>Resume saved practice</Button>
                      <Button variant="light" loading={busy} onClick={() => void startReview()}>Start new mixed review</Button>
                      <Button variant="default" disabled={busy} onClick={cancelSavedChoice}>Cancel</Button>
                    </Group>
                  </Alert>
                )}
              </Stack>
            </Paper>
            <Stack component="ul" className={classes.lessonList} gap={0}>
              {EXISTING_PRACTICE_PROFILES.map((profile) => (
                <ReviewRow key={profileKey(profile)} profile={profile} {...rowProps(profile)} />
              ))}
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}
