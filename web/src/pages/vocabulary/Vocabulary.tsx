import {
  Accordion, Alert, Anchor, Badge, Box, Button, Checkbox, Group, List, Paper, Select, Stack, Text, TextInput, ThemeIcon, Title,
} from "@mantine/core";
import { IconAlertCircle, IconBook2, IconBookmark, IconSearch } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import type { VocabularyEntry, VocabularySense, VocabularyTeachingClaim } from "../../api/models";
import EmptyState from "../../components/EmptyState";
import classes from "../../theme.module.css";
import { filterVocabulary, hasRecordedTeaching, SITUATIONS, type SituationId } from "./vocabularyFilters";
import { useVocabularyContext } from "./useVocabularyContext";
import { useVocabularyEntries } from "./useVocabularyEntries";
import VocabularyPractice from "./VocabularyPractice";
import pageClasses from "./Vocabulary.module.css";

function claimFor(sense: VocabularySense, entry: VocabularyEntry, claims: VocabularyTeachingClaim[]) {
  return claims.find((claim) => claim.entryId === entry.entryId && claim.senseId === sense.senseId);
}

function reviewLabel(reviewState: string) {
  return reviewState === "draft-awaiting-teaching-review" || reviewState === "draft-not-teacher-reviewed"
    ? "Draft — awaiting teaching review" : reviewState.replaceAll("-", " ");
}

function SenseDetails({ entry, sense, claims }: {
  entry: VocabularyEntry;
  sense: VocabularySense;
  claims: VocabularyTeachingClaim[];
}) {
  const claim = claimFor(sense, entry, claims);
  return (
    <Stack component="section" aria-label={sense.meaning} gap="md" className={`${classes.vocabularySense} ${pageClasses.sense}`}>
      <Group gap="xs" align="center">
        <Text lang="en" fw={650}>{sense.meaning}</Text>
        {claim?.meaningRecorded && <Badge color="gray" variant="light">Meaning in saved lesson teaching</Badge>}
      </Group>
      <Box>
        <Text size="xs" fw={650} c="dimmed">Active forms and bundles</Text>
        <Group gap="xs" mt={6} align="stretch">
          {sense.activeForms.map((form) => (
            <Paper key={form.formId} px="sm" py={6} className={`${classes.vocabularyForm} ${pageClasses.form}`}>
              <Text lang="da" fw={650}>{form.text}</Text>
              <Text size="xs" c="dimmed">{form.label.replaceAll("-", " ")}</Text>
              {claim?.formIds.includes(form.formId) && (
                <Badge color="gray" variant="outline" size="xs" mt={4}>In saved lesson teaching</Badge>
              )}
            </Paper>
          ))}
        </Group>
      </Box>
      {sense.restrictions.length > 0 && (
        <Box>
          <Text size="xs" fw={650} c="dimmed">Use notes</Text>
          <List size="sm" mt={4}>{sense.restrictions.map((restriction) => <List.Item key={restriction}>{restriction}</List.Item>)}</List>
        </Box>
      )}
      <Box>
        <Text size="xs" fw={650} c="dimmed">Authored examples</Text>
        {sense.examples.length > 0 ? (
          <Stack component="ul" className={classes.vocabularyExampleList} gap="xs" mt={4}>
            {sense.examples.map((example) => (
              <Box component="li" key={example.exampleId}>
                <Text lang="da">{example.danish}</Text>
                {example.english && <Text lang="en" size="sm" c="dimmed">{example.english}</Text>}
                {example.scene && <Text lang="en" size="xs" c="dimmed">Scene: {example.scene}</Text>}
              </Box>
            ))}
          </Stack>
        ) : <Text size="sm" c="dimmed" mt={4}>{sense.exampleNote ?? "No authored example is available for this selected use."}</Text>}
      </Box>
      {sense.lessons.length > 0 && (
        <Box>
          <Text size="xs" fw={650} c="dimmed">Related lessons</Text>
          <Group gap="xs" mt={4}>
            {sense.lessons.map((lesson) => (
              <Anchor key={lesson.focusId} component={RouterLink} to={`/#lesson-${lesson.focusId}`} size="sm">
                {lesson.title}
              </Anchor>
            ))}
          </Group>
        </Box>
      )}
      <Group gap="xs">
        <Badge color="gray" variant="light">{reviewLabel(sense.reviewState)}</Badge>
        {sense.sourceUrls.map((url, index) => (
          <Anchor key={url} href={url} target="_blank" rel="noreferrer" size="xs">Source {index + 1}</Anchor>
        ))}
      </Group>
    </Stack>
  );
}

function EntryCard({ entry, claims }: { entry: VocabularyEntry; claims: VocabularyTeachingClaim[] }) {
  const recorded = hasRecordedTeaching(entry, claims);
  const focalText = entry.senses[0]?.activeForms[0]?.text ?? entry.headword;
  return (
    <Paper component="li" className={`${classes.vocabularyCard} ${pageClasses.entry}`}>
      <Accordion variant="unstyled" transitionDuration={0}>
        <Accordion.Item value={entry.entryId}>
          <Accordion.Control>
            <Group justify="space-between" align="center" wrap="nowrap" className={classes.vocabularyCardHeading}>
              <Box className={pageClasses.entryHeading}>
                <Title component="span" order={3} size="h3" lang="da" className={pageClasses.danishWord}>{focalText}</Title>
                {focalText !== entry.headword && (
                  <Text size="xs" c="dimmed">Headword: <span lang="da">{entry.headword}</span></Text>
                )}
                <Text lang="en" size="sm" c="dimmed" className={pageClasses.meaning}>{entry.senses.map((sense) => sense.meaning).join("; ")}</Text>
              </Box>
              {recorded && <Badge color="gray" variant="light">In saved lesson teaching</Badge>}
            </Group>
          </Accordion.Control>
          <Accordion.Panel>
            <Stack gap="lg">
              {entry.senses.map((sense) => <SenseDetails key={sense.senseId} entry={entry} sense={sense} claims={claims} />)}
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Paper>
  );
}

export default function Vocabulary() {
  const catalog = useVocabularyEntries();
  const personal = useVocabularyContext(catalog.data?.libraryRevision);
  const [search, setSearch] = useState("");
  const [situation, setSituation] = useState<SituationId>("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const claims = useMemo(() => personal.context?.items ?? [], [personal.context]);
  const entries = useMemo(() => filterVocabulary(
    catalog.data?.items ?? [], search, situation, savedOnly, claims,
  ), [catalog.data?.items, claims, savedOnly, search, situation]);
  const groups = SITUATIONS.slice(1).map((group) => ({
    ...group,
    entries: entries.filter((entry) => situation === "all" ? entry.situationIds[0] === group.value : group.value === situation),
  })).filter((group) => group.entries.length > 0);

  return (
    <Stack gap="lg" maw={1280} mx="auto" className={`${classes.vocabularyLibrary} ${pageClasses.library}`}>
      <Box className={pageClasses.pageHeader}>
        <Title order={1}>Vocabulary</Title>
        <Text c="dimmed" mt={6} maw={700}>
          Find a Danish word or phrase, then open it for forms, meanings, examples and related lessons.
        </Text>
      </Box>

      <Paper withBorder p={{ base: "sm", sm: "lg" }} className={pageClasses.lookup}>
        <Group align="end" className={pageClasses.lookupControls}>
          <TextInput label="Search vocabulary" description="Danish word or form, or English meaning"
            placeholder="Try ‘har’, ‘bicycle’ or ‘station’" value={search}
            onChange={(event) => setSearch(event.currentTarget.value)} leftSection={<IconSearch size={18} />} size="md" />
          <Select label="Situation" value={situation} data={[...SITUATIONS]}
            onChange={(value) => setSituation((value ?? "all") as SituationId)} allowDeselect={false} size="md" />
        </Group>
        <Checkbox mt="md" label="In saved lesson teaching" description="Matches appear after saved teaching is loaded"
          checked={savedOnly}
          onChange={(event) => setSavedOnly(event.currentTarget.checked)} />
        <Anchor href="#vocabulary-learning-tools" size="sm" mt="sm" className={pageClasses.toolsShortcut}>
          Saved teaching and practice
        </Anchor>
      </Paper>

      <Box className={pageClasses.contentLayout}>
        <Stack gap="xl" className={pageClasses.results} id="vocabulary-results">
          {catalog.isPending && <Text role="status">Loading vocabulary…</Text>}
          {catalog.isError && (
            <Alert color="red" icon={<IconAlertCircle size={18} />} title="Vocabulary unavailable" role="alert">
              The reference library could not be loaded. <Button variant="subtle" size="compact-sm" onClick={() => void catalog.refetch()}>Try again</Button>
            </Alert>
          )}
          {catalog.data && (
            <>
              <Group justify="space-between" align="baseline" gap="sm">
                <Title order={2} size="h3">Reference library</Title>
                <Text role="status" size="sm" c="dimmed" aria-live="polite">
                  {entries.length} of {catalog.data.items.length} entries shown
                </Text>
              </Group>
              {groups.length === 0 ? (
                <Paper withBorder>
                  <EmptyState icon={IconBook2} label="No vocabulary matches these filters."
                    hint="Change the search, situation or saved-teaching filter." />
                </Paper>
              ) : groups.map((group) => (
                <Box component="section" aria-labelledby={`vocabulary-${group.value}`} key={group.value}>
                  <Group justify="space-between" align="baseline" mb="sm" gap="sm">
                    <Title id={`vocabulary-${group.value}`} order={2} size="h3">{group.label}</Title>
                    <Badge color="gray" variant="light">{group.entries.length}</Badge>
                  </Group>
                  <Stack component="ul" className={classes.vocabularyList} gap={6}>
                    {group.entries.map((entry) => <EntryCard key={entry.entryId} entry={entry} claims={claims} />)}
                  </Stack>
                </Box>
              ))}
            </>
          )}
        </Stack>

        <Stack gap="md" className={pageClasses.learningTools}>
          <Paper component="section" id="vocabulary-learning-tools" tabIndex={-1}
            aria-labelledby="saved-teaching-title" withBorder p="md" className={`${pageClasses.toolCard} ${pageClasses.toolsTarget}`}>
            <Stack gap="sm">
              <Group gap="sm" wrap="nowrap">
                <ThemeIcon color="gray" variant="light" size="lg" radius="md">
                  <IconBookmark size={19} aria-hidden="true" />
                </ThemeIcon>
                <Box>
                  <Title id="saved-teaching-title" order={2} size="h3">Saved lesson teaching</Title>
                  <Text size="sm" c="dimmed">Connect this library to teaching saved in this browser session.</Text>
                </Box>
              </Group>
              <Button variant="default" fullWidth disabled={!catalog.data} loading={personal.loading}
                onClick={() => void personal.load()}>
                Load saved lesson teaching
              </Button>
              {personal.context && (
                <Text role="status" size="sm" c="dimmed">
                  {claims.length} {claims.length === 1 ? "selected use has" : "selected uses have"} recorded teaching in this browser session. Open a word to see which meanings and forms were included.
                </Text>
              )}
              {personal.message && <Alert color="blue" icon={<IconAlertCircle size={18} />} role="status">{personal.message}</Alert>}
            </Stack>
          </Paper>
          {catalog.data && <VocabularyPractice context={personal.context} onInvalidate={personal.invalidate} />}
        </Stack>
      </Box>
    </Stack>
  );
}
