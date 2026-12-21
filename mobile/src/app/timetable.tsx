import { router } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { useColors } from "@/components/theme";
import { Chip, EmptyState, Glass, IconButton, Button, Screen, Section, Skeleton, Tappable, TopBar, Txt, tap } from "@/components/ui";
import { addDays, dayKey, startOfWeek, TimelineItem, UpcomingRow, useTimetable, WeekStrip } from "@/features/timetable";
import { hijriToday } from "@/lib/format";
import { radius, space } from "@/theme";
import { locale, t } from "@/lib/i18n";

const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale(), o).format(d);

export default function TimetableScreen() {
  const c = useColors();
  const { events, courses, isTeacher, isLoading, refetch, isRefetching } = useTimetable();
  const [selected, setSelected] = useState(() => new Date());
  const weekStart = startOfWeek(selected);
  const today = new Date();
  const isToday = dayKey(selected) === dayKey(today);

  const dayEvents = useMemo(() => events.filter((e) => dayKey(e.start) === dayKey(selected)), [events, selected]);
  const later = useMemo(() => {
    const endOfDay = addDays(new Date(selected.getFullYear(), selected.getMonth(), selected.getDate()), 1).getTime();
    return events.filter((e) => e.start.getTime() >= endOfDay).slice(0, 5);
  }, [events, selected]);
  const nextAfter = later[0];
  const weekCount = events.filter((e) => e.start >= weekStart && e.start < addDays(weekStart, 7)).length;

  const schedule = () => {
    tap();
    if (courses.length === 1) router.push({ pathname: "/teacher/[courseId]", params: { courseId: courses[0].id, tab: "live", action: "new" } });
    else if (courses.length) router.navigate("/courses");
    else router.push("/teacher/private");
  };

  const dayTitle = isToday ? "Today" : dayKey(selected) === dayKey(addDays(today, 1)) ? "Tomorrow" : fmt({ weekday: "long" }, selected);

  return (
    <Screen
      glow
      header={<TopBar title="Timetable" transparent right={isTeacher ? <IconButton name="plus" label="Schedule a class" onPress={schedule} /> : undefined} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingTop: space.md }}>
        <View style={{ gap: 2 }}>
          <Txt variant="display">{fmt({ month: "long" }, weekStart)}</Txt>
          <Txt variant="caption" faint>{[fmt({ year: "numeric" }, weekStart), hijriToday(selected)].filter(Boolean).join(" · ")}</Txt>
        </View>
        <View style={{ flexDirection: "row", gap: space.xs, alignItems: "center" }}>
          <IconButton name="chevron-left" label="Previous week" onPress={() => setSelected(addDays(selected, -7))} />
          {!isToday ? (
            <Tappable accessibilityLabel="Jump to today" onPress={() => setSelected(new Date())} style={{ paddingHorizontal: 12, height: 36, borderRadius: 18, justifyContent: "center", backgroundColor: c.accentSoft }}>
              <Txt variant="caption" accent style={{ fontSize: 13 }}>Today</Txt>
            </Tappable>
          ) : null}
          <IconButton name="chevron-right" label="Next week" onPress={() => setSelected(addDays(selected, 7))} />
        </View>
      </View>

      <Glass style={{ borderRadius: radius.xl, padding: 6, marginTop: space.lg }}>
        <WeekStrip weekStart={weekStart} selected={selected} onSelect={setSelected} events={events} />
      </Glass>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: space.xl, marginBottom: space.md }}>
        <View>
          <Txt variant="title">{dayTitle}</Txt>
          <Txt variant="small" faint>{fmt({ day: "numeric", month: "long" }, selected)}</Txt>
        </View>
        <Chip label={t("{n} this week", { n: weekCount })} icon="calendar" />
      </View>

      {isLoading ? (
        <View style={{ gap: space.md }}>
          <Skeleton height={110} />
          <Skeleton height={110} />
        </View>
      ) : dayEvents.length ? (
        <View>
          {dayEvents.map((e, i) => <TimelineItem key={e.key} event={e} isTeacher={isTeacher} last={i === dayEvents.length - 1} index={i} />)}
        </View>
      ) : (
        <EmptyState
          icon="sun"
          title={isToday ? "Nothing scheduled today" : "A free day"}
          copy={nextAfter ? `Your next ${nextAfter.kind === "private" ? "private lesson" : "class"} is ${fmt({ weekday: "long", day: "numeric", month: "short" }, nextAfter.start)}.` : isTeacher ? "Schedule a live class and it will appear here for your learners." : "Your teachers haven't scheduled any live classes yet."}
          action={
            nextAfter ? (
              <Button label="Go to next class" kind="soft" compact iconRight="arrow-right" onPress={() => setSelected(nextAfter.start)} />
            ) : isTeacher ? (
              <Button label="Schedule a class" kind="soft" compact icon="plus" onPress={schedule} />
            ) : undefined
          }
        />
      )}

      {later.length ? (
        <Section title="Coming up" style={{ marginTop: space.xxl }}>
          <Glass style={{ borderRadius: radius.lg }}>
            {later.map((e, i) => <UpcomingRow key={e.key} event={e} isTeacher={isTeacher} first={i === 0} />)}
          </Glass>
        </Section>
      ) : null}
    </Screen>
  );
}
