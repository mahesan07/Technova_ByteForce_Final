import { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  COURSES_KEY,
  loadCreatedCourses,
  saveCreatedCourses,
} from '../data/teacher/courseStore';

const TeacherCourseContext = createContext(null);

export function TeacherCourseProvider({ children }) {
  const [created, setCreated] = useState(() => loadCreatedCourses());

  useEffect(() => {
    saveCreatedCourses(created);
  }, [created]);

  const addCourse = useCallback((course) => {
    setCreated((prev) => {
      const existing = prev.some((c) => c.id === course.id);
      if (existing) {
        return prev.map((c) => (c.id === course.id ? { ...c, ...course } : c));
      }
      return [course, ...prev];
    });
  }, []);

  const saveDraft = useCallback((course) => {
    setCreated((prev) => {
      const existing = prev.some((c) => c.id === course.id);
      if (existing) {
        return prev.map((c) => (c.id === course.id ? { ...c, ...course } : c));
      }
      return [course, ...prev];
    });
  }, []);

  const updateCourse = useCallback((id, patch) => {
    setCreated((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteCourse = useCallback((id) => {
    setCreated((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const patchCourseIn = useCallback((id, mapFn) => {
    setCreated((prev) => prev.map((c) => (c.id === id ? mapFn(c) : c)));
  }, []);

  const addSet = useCallback((courseId, set) => {
    setCreated((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, sets: [...(c.sets || []), set] } : c,
      ),
    );
  }, []);

  const updateSet = useCallback((courseId, setId, patch) => {
    setCreated((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              sets: (c.sets || []).map((s) => (s.id === setId ? { ...s, ...patch } : s)),
            }
          : c,
      ),
    );
  }, []);

  const deleteSet = useCallback((courseId, setId) => {
    setCreated((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, sets: (c.sets || []).filter((s) => s.id !== setId) }
          : c,
      ),
    );
  }, []);

  const addAssessment = useCallback((courseId, setId, assessment) => {
    setCreated((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              sets: (c.sets || []).map((s) =>
                s.id === setId
                  ? { ...s, assessments: [...(s.assessments || []), assessment] }
                  : s,
              ),
            }
          : c,
      ),
    );
  }, []);

  const saveAssessment = useCallback((courseId, setId, assessment) => {
    setCreated((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              sets: (c.sets || []).map((s) =>
                s.id === setId
                  ? {
                      ...s,
                      assessments: (s.assessments || []).map((a) =>
                        a.id === assessment.id ? assessment : a,
                      ),
                    }
                  : s,
              ),
            }
          : c,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      created,
      addCourse,
      saveDraft,
      updateCourse,
      deleteCourse,
      patchCourseIn,
      addSet,
      updateSet,
      deleteSet,
      addAssessment,
      saveAssessment,
    }),
    [
      created,
      addCourse,
      saveDraft,
      updateCourse,
      deleteCourse,
      patchCourseIn,
      addSet,
      updateSet,
      deleteSet,
      addAssessment,
      saveAssessment,
    ],
  );

  return <TeacherCourseContext.Provider value={value}>{children}</TeacherCourseContext.Provider>;
}

export function useTeacherCourses() {
  const ctx = useContext(TeacherCourseContext);
  if (!ctx) throw new Error('useTeacherCourses must be used within TeacherCourseProvider');
  return ctx;
}

export { COURSES_KEY };
