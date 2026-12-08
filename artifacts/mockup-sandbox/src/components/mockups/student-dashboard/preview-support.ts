type PreviewLesson = {
  id: string | number;
  title: string;
  unit: string;
  duration?: string;
  url: string;
};

const noLessons: PreviewLesson[] = [];

export function useAppAuth() {
  return { signOut: async () => undefined };
}

export function useCourseLessons() {
  return {
    data: noLessons,
    isLoading: false,
    error: null as Error | null,
    refetch: async () => undefined,
  };
}