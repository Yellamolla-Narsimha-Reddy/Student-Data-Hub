import { z } from "zod";
import {
  insertAnnouncementSchema,
  insertAttendanceSchema,
  insertMarkSchema,
  insertStudentProfileSchema,
  insertSubjectSchema,
  insertTaskSchema,
  insertTimetableEntrySchema,
  type Announcement,
  type AttendanceRecord,
  type CgpaSummary,
  type Mark,
  type Semester,
  type SemesterGpaSummary,
  type StudentProfile,
  type Subject,
  type Task,
  type TimetableEntry,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    me: {
      method: "GET" as const,
      path: "/api/auth/user",
      responses: {
        200: z.custom<StudentProfile | null>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  profile: {
    get: {
      method: "GET" as const,
      path: "/api/profile",
      responses: {
        200: z.custom<StudentProfile>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: "PATCH" as const,
      path: "/api/profile",
      input: insertStudentProfileSchema.partial(),
      responses: {
        200: z.custom<StudentProfile>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  subjects: {
    list: {
      method: "GET" as const,
      path: "/api/subjects",
      responses: {
        200: z.array(z.custom<Subject>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/subjects",
      input: insertSubjectSchema,
      responses: {
        201: z.custom<Subject>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  marks: {
    listBySemester: {
      method: "GET" as const,
      path: "/api/marks",
      input: z
        .object({
          semesterId: z.coerce.number().optional(),
        })
        .optional(),
      responses: {
        200: z.array(z.custom<Mark>()),
        401: errorSchemas.unauthorized,
      },
    },
    upsert: {
      method: "POST" as const,
      path: "/api/marks",
      input: insertMarkSchema,
      responses: {
        201: z.custom<Mark>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    gpaSummary: {
      method: "GET" as const,
      path: "/api/marks/gpa",
      responses: {
        200: z.array(z.custom<SemesterGpaSummary>()),
        401: errorSchemas.unauthorized,
      },
    },
    cgpaSummary: {
      method: "GET" as const,
      path: "/api/marks/cgpa",
      responses: {
        200: z.custom<CgpaSummary>(),
        401: errorSchemas.unauthorized,
      },
    },
    semesters: {
      method: "GET" as const,
      path: "/api/semesters",
      responses: {
        200: z.array(z.custom<Semester>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  attendance: {
    list: {
      method: "GET" as const,
      path: "/api/attendance",
      input: z
        .object({
          month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
        })
        .optional(),
      responses: {
        200: z.array(z.custom<AttendanceRecord>()),
        401: errorSchemas.unauthorized,
      },
    },
    upsert: {
      method: "POST" as const,
      path: "/api/attendance",
      input: insertAttendanceSchema,
      responses: {
        201: z.custom<AttendanceRecord>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  timetable: {
    list: {
      method: "GET" as const,
      path: "/api/timetable",
      input: z
        .object({
          dayOfWeek: z.coerce.number().min(0).max(6).optional(),
        })
        .optional(),
      responses: {
        200: z.array(z.custom<TimetableEntry>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/timetable",
      input: insertTimetableEntrySchema,
      responses: {
        201: z.custom<TimetableEntry>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  tasks: {
    list: {
      method: "GET" as const,
      path: "/api/tasks",
      responses: {
        200: z.array(z.custom<Task>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/tasks",
      input: insertTaskSchema,
      responses: {
        201: z.custom<Task>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: "PATCH" as const,
      path: "/api/tasks/:id",
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<Task>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  announcements: {
    list: {
      method: "GET" as const,
      path: "/api/announcements",
      responses: {
        200: z.array(z.custom<Announcement>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/announcements",
      input: insertAnnouncementSchema,
      responses: {
        201: z.custom<Announcement>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type UnauthorizedError = z.infer<typeof errorSchemas.unauthorized>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
