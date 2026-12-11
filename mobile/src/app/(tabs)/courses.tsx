import { useContentWidth } from "@/features/frame";
import { router } from "expo-router";
import { ScrollView, useWindowDimensions, View } from "react-native";
import {
  getListStudentCoursesQueryKey,
  getListTeacherCoursesQueryKey,
  useListStudentCourses,
  useListTeacherCourses,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { EmptyState, ErrorState, ListGroup, ListRow, PageHeader, Section, Skeleton } from "@/components/ui";
import { CourseTile } from "@/features/student-home";
import { TeachingCourseCard } from "@/features/teacher-home";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import Animated, { FadeInDown } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { CourseCard, Footer } from "@/components/public";
import { Button, Gap, Headline, Kicker, Screen, Txt } from "@/components/ui";
import { publicCourses } from "@/lib/content";
import { space } from "@/theme";

export default function CoursesScreen() {
  const { user } = useAuth();
  if (user?.role === "student") return <MyCourses />;
  if (user?.role === "teacher") return <MyClasses />;
  return <Catalogue />;
}

function MyCourses() {
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const list = courses.data ?? [];
  return (
    <Screen tabs glow refreshing={courses.isRefetching} onRefresh={() => void courses.refetch()}>
      <PageHeader eyebrow="Learn" title="My" em="courses." copy="Everything assigned to you, with your progress through each one." />
      <Gap size={space.xl} />
      {courses.isLoading ? (
        <Skeleton height={240} />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
      ) : list.length ? (
        <View style={{ gap: space.lg }}>
          {list.map((course, index) => (
            <Animated.View key={course.id} entering={FadeInDown.duration(400).delay(index * 70)}>
              <CourseTile course={course} wide />
            </Animated.View>
          ))}
        </View>
      ) : (
        <EmptyState icon="book" title="No courses yet" copy="Course access is assigned by the institute after enrolment is confirmed." />
      )}
      <Gap size={space.xxl} />
      <Section title="Explore the institute">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}>
          {publicCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </ScrollView>
      </Section>
      <Gap size={space.lg} />
      <ListGroup>
        <ListRow first icon="map" title="Study roadmap" subtitle="See every stage of the Qur’an and Arabic pathways" onPress={() => router.push("/roadmap")} />
        <ListRow icon="credit-card" title="Plans & fees" onPress={() => router.push("/plans")} />
      </ListGroup>
    </Screen>
  );
}

function MyClasses() {
  const c = useColors();
  const courses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey() } });
  const list = courses.data ?? [];
  return (
    <Screen tabs glow refreshing={courses.isRefetching} onRefresh={() => void courses.refetch()}>
      <PageHeader eyebrow="Teach" title="Your" em="classes." copy="Lessons, live classes, files and discussions for each course you teach." />
      <Gap size={space.xl} />
      {courses.isLoading ? (
        <Skeleton height={200} />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
      ) : list.length ? (
        <View style={{ gap: space.md }}>
          {list.map((course, index) => (
            <Animated.View key={course.id} entering={FadeInDown.duration(400).delay(index * 70)}>
              <TeachingCourseCard course={course} />
            </Animated.View>
          ))}
        </View>
      ) : (
        <EmptyState icon="book" title="No teaching courses assigned" copy="Ask an institute administrator to assign teaching access to your account." />
      )}
      <Gap size={space.xl} />
      <ListGroup>
        <ListRow first icon="user-check" iconColor={c.info} title="Private lessons" subtitle="One-to-one sessions and private learners" onPress={() => router.push("/teacher/private")} />
      </ListGroup>
    </Screen>
  );
}

function Catalogue() {
  const { gutter } = useContentWidth();
  const grid = useWindowDimensions().width >= 1000;
  return (
    <Screen tabs glow header={<BrandBar />} contentStyle={gutter ? { paddingHorizontal: space.xl + 12 + gutter } : undefined}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Al-Raajih Institute / Courses</Kicker>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <Headline lead="Our" em="courses." variant="hero" />
          <View style={{ alignItems: "flex-end" }}>
            <Txt variant="number" accent>03</Txt>
            <Txt variant="kicker" muted style={{ textAlign: "right" }}>Courses to{"\n"}explore</Txt>
          </View>
        </View>
        <Txt muted>Choose a course to meet its teacher and see the information currently available.</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      <View style={grid ? { flexDirection: "row", gap: space.lg, alignItems: "stretch" } : { gap: space.lg }}>
        {publicCourses.map((course, index) => (
          <Animated.View key={course.id} entering={FadeInDown.duration(500).delay(100 + index * 80)} style={grid ? { flex: 1 } : undefined}>
            <CourseCard course={course} wide />
          </Animated.View>
        ))}
      </View>
      <Gap size={space.xl} />
      <View style={{ gap: space.md }}>
        <Txt variant="title">Looking for Arabic?</Txt>
        <Txt muted>Arabic courses are on their way. Explore the Arabic pathway on the roadmap in the meantime.</Txt>
        <View style={{ flexDirection: "row", gap: space.md, flexWrap: "wrap" }}>
          <Button label="Arabic pathway" kind="secondary" compact onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "arabic" } })} />
          <Button label="Plans & fees" kind="secondary" compact onPress={() => router.push("/plans")} />
        </View>
      </View>
      <Footer />
    </Screen>
  );
}
