import {
  ActionIcon, AppShell, Box, Burger, Divider, Drawer, Group, Indicator, Loader, NavLink, ScrollArea, Text, Tooltip,
  useComputedColorScheme, useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import {
  IconBook2, IconFlask, IconHistory, IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand, IconMoon,
  IconRefresh, IconSun, IconVocabulary,
} from "@tabler/icons-react";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link as RouterLink, Route, Routes, useLocation, useMatch, useNavigationType } from "react-router-dom";
import BrandMark from "./components/BrandMark";
import ChangelogErrorBoundary from "./components/ChangelogErrorBoundary";
import VersionStamp from "./components/VersionStamp";
import { useChangelogUnseen } from "./hooks/useChangelogSeen";
import NotFound from "./pages/NotFound";
import Lessons from "./pages/lessons/Lessons";
import Playground from "./pages/playground/Playground";
import Practice from "./pages/practice/Practice";
import Vocabulary from "./pages/vocabulary/Vocabulary";
import classes from "./theme.module.css";

const Changelog = lazy(() => import("./pages/Changelog"));

function storedRail() {
  try {
    const choice = localStorage.getItem("astrid.viewSettings.appShell.navCollapsed");
    return choice === null ? undefined : choice === "true";
  } catch {
    return undefined;
  }
}

function persistRail(collapsed: boolean) {
  try {
    localStorage.setItem("astrid.viewSettings.appShell.navCollapsed", String(collapsed));
  } catch {
    // View settings remain usable for this page when browser storage is unavailable.
  }
}

interface NavigationProps {
  changelog: boolean;
  changelogUnseen: boolean;
  close: () => void;
  lessons: boolean;
  playground: boolean;
  review: boolean;
  rail: boolean;
  vocabulary: boolean;
}

function PrimaryNavigation({ changelog, changelogUnseen, close, lessons, playground, review, rail, vocabulary }: NavigationProps) {
  const link = (to: string, label: string, active: boolean, icon: ReactNode) => {
    const item = (
      <NavLink component={RouterLink} to={to} active={active}
        aria-current={active ? (to === "/#review" ? "location" : "page") : undefined}
        label={rail ? undefined : label} leftSection={icon} aria-label={label}
        className={rail ? classes.railLink : undefined} onClick={close} />
    );
    return rail ? <Tooltip label={label} position="right">{item}</Tooltip> : item;
  };
  return (
    <>
      <AppShell.Section grow component={ScrollArea} className={classes.navScroll}>
        <Box role="group" aria-label="Learn Danish" className={classes.navGroup}>
          {!rail && <Text size="xs" fw={650} c="dimmed" className={classes.navCaption}>Learn Danish</Text>}
          {link("/", "Lessons", lessons && !review, <IconBook2 size={20} stroke={1.7} aria-hidden="true" />)}
          {link("/#review", "Review", review, <IconRefresh size={20} stroke={1.7} aria-hidden="true" />)}
          {link("/vocabulary", "Vocabulary", vocabulary, <IconVocabulary size={20} stroke={1.7} aria-hidden="true" />)}
        </Box>
        <Box role="group" aria-label="Developer tools" className={classes.navGroup}>
          {rail ? <Divider my={4} mx="xs" /> : <Text size="xs" fw={650} c="dimmed" className={classes.navCaption}>Developer tools</Text>}
          {link("/playground", "Engine playground", playground, <IconFlask size={20} stroke={1.7} aria-hidden="true" />)}
        </Box>
      </AppShell.Section>
      <AppShell.Section className={classes.navFooter}>
        {link("/changelog", "Changelog", changelog,
          <Indicator disabled={!changelogUnseen} size={7} color="red" offset={2}
            title={changelogUnseen ? "What's new" : undefined}><IconHistory size={20} stroke={1.7} aria-hidden="true" /></Indicator>)}
        <Box ta={rail ? "center" : "start"} className={classes.navVersion}>
          <VersionStamp href="/changelog" compact={rail} className={classes.versionStamp} />
        </Box>
      </AppShell.Section>
    </>
  );
}

/**
 * Practice recovers its run once, on mount, from the URL and browser storage. Its own URL binding
 * (`?session=<id>`) replaces the entry and must keep the mounted run; a pushed navigation to
 * /practice (the nav link) starts recovery afresh, as the former full page load did. Fragment
 * links (skip link) arrive as POP with the same session and keep the run too, but Back/Forward
 * onto an entry for a different session remounts so the run always matches its URL.
 */
function PracticeRoute() {
  const { key, search } = useLocation();
  const navigationType = useNavigationType();
  const session = new URLSearchParams(search).get("session");
  const [mount, setMount] = useState({ location: key, instance: key, session });
  if (mount.location !== key) {
    const restart = navigationType === "PUSH" || (navigationType === "POP" && session !== mount.session);
    setMount({ location: key, instance: restart ? key : mount.instance, session });
  }
  return <Practice key={mount.instance} />;
}

/**
 * A pushed navigation moves focus to the main landmark or a linked course heading or row.
 * A direct course deep link also needs to focus its target once React renders it. Practice's
 * URL replacement and subsequent history traversals leave focus in place.
 */
function useRouteChangeFocus() {
  const { hash, key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const initialLoad = useRef(true);
  useEffect(() => {
    const firstRender = initialLoad.current;
    initialLoad.current = false;
    if (navigationType !== "PUSH" && !firstRender) return;
    const courseAnchor = pathname === "/" && (hash === "#review" || /^#(?:course|lesson)-/.test(hash));
    const anchored = courseAnchor ? document.getElementById(hash.slice(1)) : null;
    if (anchored) {
      anchored.focus({ preventScroll: true });
      anchored.scrollIntoView({ block: "start" });
    } else if (navigationType === "PUSH") document.getElementById("main-content")?.focus();
  }, [hash, key, navigationType, pathname]);
}

function RouteContent() {
  return (
    <Routes>
      <Route path="/" element={<Lessons />} />
      <Route path="/practice" element={<PracticeRoute />} />
      <Route path="/vocabulary" element={<Vocabulary />} />
      <Route path="/playground" element={<Playground />} />
      <Route
        path="/changelog"
        element={(
          <ChangelogErrorBoundary>
            <Suspense fallback={<Group justify="center" py="xl"><Loader aria-label="Loading changelog" /></Group>}>
              <Changelog />
            </Suspense>
          </ChangelogErrorBoundary>
        )}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  const [opened, { open, close }] = useDisclosure();
  const mobileNavTrigger = useRef<HTMLButtonElement>(null);
  const railToggle = useRef<HTMLButtonElement>(null);
  const [collapsed, setCollapsed] = useState(storedRail);
  const desktop = useMediaQuery("(min-width: 48em)", false, { getInitialValueInEffect: false });
  const tablet = useMediaQuery("(min-width: 48em) and (max-width: 63.99em)");
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme("light", { getInitialValueInEffect: false });
  const rail = collapsed ?? tablet;
  const mobileNavigationOpen = opened && !desktop;
  useRouteChangeFocus();
  const location = useLocation();
  const changelog = useMatch("/changelog") !== null;
  const playground = useMatch("/playground") !== null;
  const learningExercise = useMatch("/practice") !== null || playground;
  const lessons = useMatch("/") !== null;
  const review = lessons && location.hash === "#review";
  const vocabulary = useMatch("/vocabulary") !== null;
  const changelogUnseen = useChangelogUnseen();
  useEffect(() => {
    if (desktop && opened) {
      close();
      railToggle.current?.focus({ preventScroll: true });
    }
  }, [close, desktop, opened]);
  useEffect(() => close(), [close, location.key]);
  const changeRail = () => {
    const next = !rail;
    setCollapsed(next);
    persistRail(next);
  };
  const dismissNavigation = () => {
    close();
    window.requestAnimationFrame(() => mobileNavTrigger.current?.focus());
  };
  const navigation = { changelog, changelogUnseen, close, lessons, playground, review, vocabulary };

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: rail ? 64 : 216, breakpoint: "sm", collapsed: { mobile: true } }}
      padding="md"
    >
      <AppShell.Header>
        <a href="#main-content" className="skip-link">
          {learningExercise ? "Skip to learning exercise" : "Skip to main content"}
        </a>
        <Group className={classes.headerBar} justify="space-between" gap="0.25rem" wrap="nowrap">
          <Group gap="0.25rem" wrap="nowrap">
            <Burger
              ref={mobileNavTrigger}
              opened={opened}
              onClick={open}
              hiddenFrom="sm"
              size="sm"
              className={classes.headerControl}
              aria-label="Toggle navigation"
              aria-haspopup="dialog"
              aria-expanded={mobileNavigationOpen}
              aria-controls="mobile-navigation"
            />
            <RouterLink to="/" className={classes.brandLink} aria-label="Astrid home"><BrandMark /></RouterLink>
            <Tooltip label={rail ? "Expand navigation" : "Collapse navigation"} position="right">
              <ActionIcon
                ref={railToggle}
                visibleFrom="sm"
                variant="subtle"
                color="gray"
                className={classes.headerControl}
                onClick={changeRail}
                aria-label={rail ? "Expand navigation" : "Collapse navigation"}
                aria-expanded={!rail}
                aria-controls="primary-navigation"
              >
                {rail ? <IconLayoutSidebarLeftExpand size={19} /> : <IconLayoutSidebarLeftCollapse size={19} />}
              </ActionIcon>
            </Tooltip>
          </Group>
          <Tooltip label={colorScheme === "dark" ? "Use light theme" : "Use dark theme"}>
            <ActionIcon
              variant="subtle"
              color="gray"
              className={classes.headerControl}
              aria-label={colorScheme === "dark" ? "Use light theme" : "Use dark theme"}
              onClick={() => setColorScheme(colorScheme === "dark" ? "light" : "dark")}
            >
              {colorScheme === "dark" ? <IconSun size={19} /> : <IconMoon size={19} />}
            </ActionIcon>
          </Tooltip>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar id="primary-navigation" aria-label="Primary navigation" p="xs" visibleFrom="sm">
        <PrimaryNavigation {...navigation} rail={rail} />
      </AppShell.Navbar>

      <Drawer opened={mobileNavigationOpen} onClose={dismissNavigation} title="Navigation" size="min(21rem, 100vw)"
        transitionProps={{ duration: 0 }}
        returnFocus={false} keepMounted padding="sm" classNames={{ title: classes.drawerTitle, header: classes.drawerHeader }}
        closeButtonProps={{ "aria-label": "Close navigation", className: classes.headerControl }}>
        <Box component="nav" id="mobile-navigation" aria-label="Primary navigation">
          {mobileNavigationOpen && <PrimaryNavigation {...navigation} rail={false} />}
        </Box>
      </Drawer>

      <AppShell.Main id="main-content" tabIndex={-1}>
        <Box className={classes.contentFrame}><RouteContent /></Box>
      </AppShell.Main>
    </AppShell>
  );
}
