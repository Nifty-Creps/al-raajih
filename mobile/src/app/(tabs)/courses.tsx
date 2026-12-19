import { Redirect, router } from "expo-router";
import { ScrollView, View } from "react-native";
import {
  getListStudentCoursesQueryKey,
  getListTeacherCoursesQueryKey,
  useListStudentCourses,
  useListTeacherCourses,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { EmptyState, ErrorState, ListGroup, ListRow, PageHeader, Section, Skeleton } from "@/components/ui";
import { useHasCourses } from "@/features/inbox";
import { CourseTile } from "@/features/student-home";
import { TeachingCourseCard } from "@/features/teacher-home";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import Animated, { FadeInDown, useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CourseLibrary, CoursesClose } from "@/features/courses-craft";
import { PageHero } from "@/features/roadmap-craft";
import { ScrollCraft } from "@/features/scroll-craft";
import { SiteBackdrop, useSite } from "@/features/visitor";
import { BrandBar } from "@/components/brand";
import { CourseCard, Footer } from "@/components/public";
import { Gap, Screen } from "@/components/ui";
import { publicCourses } from "@/lib/content";
import { space, TAB_BAR_SPACE } from "@/theme";

export default function CoursesScreen() {
  const { user } = useAuth();
  const hasCourses = useHasCourses();
  // Signed in with no course, there is no courses page: go Home instead.
  if (hasCourses === false) return <Redirect href="/" />;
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
  const p = useSite();
  const insets = useSafeAreaInsets();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(ref);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <SiteBackdrop />
      <StatusBar style={p.light ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top }}>
        <BrandBar />
      </View>
      <ScrollCraft y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5 + 8 }}>
          <PageHero eyebrow="COURSES" lead="Our" em="courses." lede="Choose a course to meet its teacher and see what’s currently available." />
          <CourseLibrary />
          <CoursesClose />
          <View style={{ paddingHorizontal: 24, width: "100%", maxWidth: 968, alignSelf: "center" }}>
            <Footer />
          </View>
        </Animated.ScrollView>
      </ScrollCraft>
    </View>
  );
}
