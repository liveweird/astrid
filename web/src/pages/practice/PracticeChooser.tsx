import { Alert, Box, Button, Group, Paper, Radio, Stack, Text, Title } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useEffect, useRef } from "react";
import type { PracticeProfile, PracticeSession } from "../../api/models";
import classes from "../../theme.module.css";
import { PracticeError } from "./PracticeMessages";
import {
  EXISTING_PRACTICE_PROFILES, MODULE_ONE_PROFILES, VOCABULARY_P1_PROFILES, VOCABULARY_P2_PROFILES,
  VOCABULARY_P3_PROFILES, profileKey,
} from "./practiceProfiles";
import { isVocabularyPractice } from "./vocabularyPracticeRun";

function ProfileChoices({ profiles, busy, selected, selectedRef }: {
  profiles: readonly PracticeProfile[];
  busy: boolean;
  selected: string | null;
  selectedRef: React.RefObject<HTMLInputElement | null>;
}) {
  return profiles.map((profile) => (
    <Paper key={profileKey(profile)} withBorder p="md">
      <Radio
        ref={selected === profileKey(profile) ? selectedRef : undefined}
        value={profileKey(profile)}
        label={profile.title}
        description={profile.description}
        disabled={busy}
      />
    </Paper>
  ));
}

export default function PracticeChooser({ selected, busy, canCancel, message, confirmation, onSelect, onStart, onCancel }: {
  selected: string | null;
  busy: boolean;
  canCancel: boolean;
  message: string;
  confirmation?: { label: "Next lesson" | "Repeat lesson"; title: string };
  onSelect: (key: string) => void;
  onStart: () => void;
  onCancel: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selectedRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const target = selectedRef.current ?? headingRef.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start", inline: "nearest" });
  }, [confirmation?.title, selected]);
  return (
    <Stack maw={920} mx="auto" gap="lg" className={`${classes.playground} ${classes.practice}`}>
      <Box>
        {confirmation && <Text size="sm" c="dimmed" fw={650}>{confirmation.label}</Text>}
        <Title ref={headingRef} tabIndex={-1} order={1} className={classes.practiceTitle} mt={confirmation ? 4 : undefined}>
          {confirmation?.title ?? "Choose your practice"}
        </Title>
        {!confirmation && (
          <Text c="dimmed" mt="xs">Choose one focus for this run. You can start another without removing saved practice.</Text>
        )}
      </Box>
      {message && <Alert icon={<IconAlertCircle size={18} />} color="red" role="alert">{message}</Alert>}
      {!confirmation && <Radio.Group value={selected} onChange={onSelect} aria-label="Practice focus">
        <Stack gap="sm">
          <Title order={2} size="h3">Module 1: First steps</Title>
          <ProfileChoices profiles={MODULE_ONE_PROFILES} busy={busy} selected={selected} selectedRef={selectedRef} />
          <Title order={2} size="h3" mt="md">A day of work and study</Title>
          <ProfileChoices profiles={VOCABULARY_P1_PROFILES} busy={busy} selected={selected} selectedRef={selectedRef} />
          <Title order={2} size="h3" mt="md">Food, cafés and shopping</Title>
          <ProfileChoices profiles={VOCABULARY_P2_PROFILES} busy={busy} selected={selected} selectedRef={selectedRef} />
          <Title order={2} size="h3" mt="md">Places and journeys</Title>
          <ProfileChoices profiles={VOCABULARY_P3_PROFILES} busy={busy} selected={selected} selectedRef={selectedRef} />
          <Title order={2} size="h3" mt="md">More practice</Title>
          <ProfileChoices profiles={EXISTING_PRACTICE_PROFILES} busy={busy} selected={selected} selectedRef={selectedRef} />
        </Stack>
      </Radio.Group>}
      <Group>
        <Button disabled={!selected || busy} loading={busy} onClick={onStart}>Start practice</Button>
        {canCancel && <Button variant="default" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </Group>
    </Stack>
  );
}

export function PracticeHeading({ session, busy, startNewRef, onStartNew }: {
  session: PracticeSession;
  busy: boolean;
  startNewRef: React.RefObject<HTMLButtonElement | null>;
  onStartNew: () => void;
}) {
  const knownAnswerRequired = session.introductionRequired || isVocabularyPractice(session);
  return (
    <Group justify="space-between" align="start">
      <Box>
        <Title order={1} className={classes.practiceTitle}>{session.title}</Title>
        {session.state !== "completed" && (
          <Text c="dimmed" maw="60ch" mt={4}>{session.followUp ? "A focused review" : "A short practice"} in {session.itemCount} {session.itemCount === 1 ? "part" : "parts"}. {knownAnswerRequired ? "Continue after a saved answer with a known outcome." : "Continue after any saved answer."}</Text>
        )}
        {session.followUp && <Button component="a" variant="subtle" px={0} href={`/practice?session=${encodeURIComponent(session.followUp.sourcePracticeSessionId)}`}>Source practice</Button>}
      </Box>
      <Button ref={startNewRef} data-practice-focus="start-new" variant="subtle" color="gray" disabled={busy} onClick={onStartNew}>Start new practice</Button>
    </Group>
  );
}

export function EmptyPractice({ error, unavailable, pending, busy, focusRef, onStartNew, onRetry }: {
  error: string;
  unavailable: boolean;
  pending: boolean;
  busy: boolean;
  focusRef: React.RefObject<HTMLDivElement | null>;
  onStartNew: () => void;
  onRetry: () => void;
}) {
  return (
    <Stack maw={920} mx="auto" className={`${classes.playground} ${classes.practice}`}>
      <PracticeError message={error} uncertain={false} recoveryUnavailable={unavailable}
        pending={pending} retryDisabled={busy} focusRef={focusRef} onStartNew={onStartNew} onRetry={onRetry} />
      {!unavailable && <Button disabled={busy} onClick={onStartNew}>Start new practice</Button>}
    </Stack>
  );
}
