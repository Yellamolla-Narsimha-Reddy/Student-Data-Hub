export * from "./models/auth";

import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const appRoleEnum = pgEnum("app_role", ["student"]);
export const submissionStatusEnum = pgEnum("submission_status", [
  "pending",
  "submitted",
]);
export const announcementTypeEnum = pgEnum("announcement_type", [
  "exam",
  "assignment",
  "general",
]);

export const studentProfiles = pgTable(
  "student_profiles",
  {
    userId: varchar("user_id").notNull().primaryKey(),
    role: appRoleEnum("role").notNull().default("student"),

    fullName: varchar("full_name", { length: 200 }).notNull(),
    rollNumber: varchar("roll_number", { length: 40 }).notNull(),
    department: varchar("department", { length: 120 }).notNull(),
    year: integer("year").notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phoneNumber: varchar("phone_number", { length: 40 }),
  },
  (t) => [
    unique("student_profiles_roll_number_unique").on(t.rollNumber),
    unique("student_profiles_email_unique").on(t.email),
  ]
);

export const studentProfilesRelations = relations(studentProfiles, ({ many }) => ({
  semesters: many(semesters),
  subjects: many(subjects),
  attendanceRecords: many(attendanceRecords),
  timetableEntries: many(timetableEntries),
  tasks: many(tasks),
  announcements: many(announcements),
}));

export const semesters = pgTable("semesters", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  name: varchar("name", { length: 60 }).notNull(),
  order: integer("order").notNull(),
});

export const semestersRelations = relations(semesters, ({ one, many }) => ({
  student: one(studentProfiles, {
    fields: [semesters.userId],
    references: [studentProfiles.userId],
  }),
  marks: many(marks),
}));

export const subjects = pgTable(
  "subjects",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
  },
  (t) => [unique("subjects_user_code_unique").on(t.userId, t.code)]
);

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  student: one(studentProfiles, {
    fields: [subjects.userId],
    references: [studentProfiles.userId],
  }),
  marks: many(marks),
  attendance: many(attendanceRecords),
  timetable: many(timetableEntries),
  tasks: many(tasks),
}));

export const marks = pgTable(
  "marks",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    semesterId: integer("semester_id").notNull(),
    subjectId: integer("subject_id").notNull(),
    score: integer("score").notNull(),
    maxScore: integer("max_score").notNull().default(100),
    credits: integer("credits").notNull().default(3),
  },
  (t) => [
    unique("marks_user_semester_subject_unique").on(
      t.userId,
      t.semesterId,
      t.subjectId
    ),
  ]
);

export const marksRelations = relations(marks, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [marks.userId],
    references: [studentProfiles.userId],
  }),
  semester: one(semesters, {
    fields: [marks.semesterId],
    references: [semesters.id],
  }),
  subject: one(subjects, {
    fields: [marks.subjectId],
    references: [subjects.id],
  }),
}));

export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    subjectId: integer("subject_id").notNull(),
    month: varchar("month", { length: 7 }).notNull(), // YYYY-MM
    classesAttended: integer("classes_attended").notNull().default(0),
    classesHeld: integer("classes_held").notNull().default(0),
  },
  (t) => [unique("attendance_user_subject_month_unique").on(t.userId, t.subjectId, t.month)]
);

export const attendanceRelations = relations(attendanceRecords, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [attendanceRecords.userId],
    references: [studentProfiles.userId],
  }),
  subject: one(subjects, {
    fields: [attendanceRecords.subjectId],
    references: [subjects.id],
  }),
}));

export const timetableEntries = pgTable("timetable_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sun..6=Sat
  subjectId: integer("subject_id").notNull(),
  startTime: varchar("start_time", { length: 5 }).notNull(), // HH:MM
  endTime: varchar("end_time", { length: 5 }).notNull(), // HH:MM
  facultyName: varchar("faculty_name", { length: 160 }).notNull(),
  location: varchar("location", { length: 80 }),
});

export const timetableRelations = relations(timetableEntries, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [timetableEntries.userId],
    references: [studentProfiles.userId],
  }),
  subject: one(subjects, {
    fields: [timetableEntries.subjectId],
    references: [subjects.id],
  }),
}));

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  subjectId: integer("subject_id"),
  type: varchar("type", { length: 40 }).notNull(), // assignment / assessment
  title: varchar("title", { length: 200 }).notNull(),
  dueDate: date("due_date").notNull(),
  submissionStatus: submissionStatusEnum("submission_status").notNull().default(
    "pending"
  ),
});

export const tasksRelations = relations(tasks, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [tasks.userId],
    references: [studentProfiles.userId],
  }),
  subject: one(subjects, {
    fields: [tasks.subjectId],
    references: [subjects.id],
  }),
}));

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  type: announcementTypeEnum("type").notNull().default("general"),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  publishedOn: date("published_on").notNull(),
  isPinned: boolean("is_pinned").notNull().default(false),
});

export const announcementsRelations = relations(announcements, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [announcements.userId],
    references: [studentProfiles.userId],
  }),
}));

export const insertStudentProfileSchema = createInsertSchema(studentProfiles).omit({
  userId: true,
});
export type StudentProfile = typeof studentProfiles.$inferSelect;
export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type UpdateStudentProfileRequest = Partial<InsertStudentProfile>;

export const insertSemesterSchema = createInsertSchema(semesters).omit({ id: true });
export type Semester = typeof semesters.$inferSelect;
export type InsertSemester = z.infer<typeof insertSemesterSchema>;

export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true });
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;

export const insertMarkSchema = createInsertSchema(marks).omit({ id: true });
export type Mark = typeof marks.$inferSelect;
export type InsertMark = z.infer<typeof insertMarkSchema>;

export const insertAttendanceSchema = createInsertSchema(attendanceRecords).omit({
  id: true,
});
export type AttendanceRecord = typeof attendanceRecords.$inferSelect;
export type InsertAttendanceRecord = z.infer<typeof insertAttendanceSchema>;

export const insertTimetableEntrySchema = createInsertSchema(timetableEntries).omit({
  id: true,
});
export type TimetableEntry = typeof timetableEntries.$inferSelect;
export type InsertTimetableEntry = z.infer<typeof insertTimetableEntrySchema>;

export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTaskRequest = Partial<InsertTask>;

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
});
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;

export interface SemesterGpaSummary {
  semesterId: number;
  semesterName: string;
  gpa: number;
  totalCredits: number;
}

export interface CgpaSummary {
  cgpa: number;
  totalCredits: number;
}
