import { and, desc, eq } from "drizzle-orm";
import {
  announcements,
  attendanceRecords,
  marks,
  semesters,
  studentProfiles,
  subjects,
  tasks,
  timetableEntries,
  type Announcement,
  type CgpaSummary,
  type InsertAnnouncement,
  type InsertAttendanceRecord,
  type InsertMark,
  type InsertSemester,
  type InsertStudentProfile,
  type InsertSubject,
  type InsertTask,
  type InsertTimetableEntry,
  type Mark,
  type Semester,
  type SemesterGpaSummary,
  type StudentProfile,
  type Subject,
  type Task,
  type TimetableEntry,
  type UpdateStudentProfileRequest,
  type UpdateTaskRequest,
} from "@shared/schema";
import { db } from "./db";

export interface IStorage {
  getStudentProfile(userId: string): Promise<StudentProfile | undefined>;
  createStudentProfile(userId: string, input: InsertStudentProfile): Promise<StudentProfile>;
  updateStudentProfile(userId: string, updates: UpdateStudentProfileRequest): Promise<StudentProfile>;

  getSemesters(userId: string): Promise<Semester[]>;
  createSemester(userId: string, input: InsertSemester): Promise<Semester>;

  getSubjects(userId: string): Promise<Subject[]>;
  createSubject(userId: string, input: InsertSubject): Promise<Subject>;

  getMarks(userId: string, filters?: { semesterId?: number }): Promise<Mark[]>;
  upsertMark(userId: string, input: InsertMark): Promise<Mark>;
  getSemesterGpaSummaries(userId: string): Promise<SemesterGpaSummary[]>;
  getCgpaSummary(userId: string): Promise<CgpaSummary>;

  getAttendance(userId: string, filters?: { month?: string }): Promise<ReturnType<typeof attendanceRecords.$inferSelect>[]>;
  upsertAttendance(userId: string, input: InsertAttendanceRecord): Promise<ReturnType<typeof attendanceRecords.$inferSelect>>;

  getTimetable(userId: string, filters?: { dayOfWeek?: number }): Promise<TimetableEntry[]>;
  createTimetableEntry(userId: string, input: InsertTimetableEntry): Promise<TimetableEntry>;

  getTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, input: InsertTask): Promise<Task>;
  updateTask(userId: string, id: number, updates: UpdateTaskRequest): Promise<Task | undefined>;

  getAnnouncements(userId: string): Promise<Announcement[]>;
  createAnnouncement(userId: string, input: InsertAnnouncement): Promise<Announcement>;
}

export class DatabaseStorage implements IStorage {
  async getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
    const [row] = await db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId));
    return row;
  }

  async createStudentProfile(userId: string, input: InsertStudentProfile): Promise<StudentProfile> {
    const [created] = await db
      .insert(studentProfiles)
      .values({ ...input, userId })
      .returning();
    return created;
  }

  async updateStudentProfile(userId: string, updates: UpdateStudentProfileRequest): Promise<StudentProfile> {
    const [updated] = await db
      .update(studentProfiles)
      .set(updates)
      .where(eq(studentProfiles.userId, userId))
      .returning();

    if (!updated) {
      throw Object.assign(new Error("Profile not found"), { status: 404 });
    }

    return updated;
  }

  async getSemesters(userId: string): Promise<Semester[]> {
    return await db.select().from(semesters).where(eq(semesters.userId, userId)).orderBy(semesters.order);
  }

  async createSemester(userId: string, input: InsertSemester): Promise<Semester> {
    const [created] = await db.insert(semesters).values({ ...input, userId }).returning();
    return created;
  }

  async getSubjects(userId: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.userId, userId)).orderBy(subjects.code);
  }

  async createSubject(userId: string, input: InsertSubject): Promise<Subject> {
    const [created] = await db.insert(subjects).values({ ...input, userId }).returning();
    return created;
  }

  async getMarks(userId: string, filters?: { semesterId?: number }): Promise<Mark[]> {
    const where = [eq(marks.userId, userId)];
    if (filters?.semesterId != null) where.push(eq(marks.semesterId, filters.semesterId));

    return await db.select().from(marks).where(and(...where)).orderBy(marks.semesterId, marks.subjectId);
  }

  async upsertMark(userId: string, input: InsertMark): Promise<Mark> {
    const [saved] = await db
      .insert(marks)
      .values({ ...input, userId })
      .onConflictDoUpdate({
        target: [marks.userId, marks.semesterId, marks.subjectId],
        set: {
          score: input.score,
          maxScore: input.maxScore,
          credits: input.credits,
        },
      })
      .returning();
    return saved;
  }

  private scoreToGradePoint(score: number, maxScore: number) {
    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
    if (pct >= 90) return 10;
    if (pct >= 80) return 9;
    if (pct >= 70) return 8;
    if (pct >= 60) return 7;
    if (pct >= 50) return 6;
    if (pct >= 40) return 5;
    return 0;
  }

  async getSemesterGpaSummaries(userId: string): Promise<SemesterGpaSummary[]> {
    const sems = await this.getSemesters(userId);
    const allMarks = await this.getMarks(userId);

    return sems.map((s) => {
      const semMarks = allMarks.filter((m) => m.semesterId === s.id);
      let totalCredits = 0;
      let weighted = 0;
      for (const m of semMarks) {
        const gp = this.scoreToGradePoint(m.score, m.maxScore);
        totalCredits += m.credits;
        weighted += gp * m.credits;
      }
      const gpa = totalCredits > 0 ? weighted / totalCredits : 0;
      return {
        semesterId: s.id,
        semesterName: s.name,
        gpa: Math.round(gpa * 100) / 100,
        totalCredits,
      };
    });
  }

  async getCgpaSummary(userId: string): Promise<CgpaSummary> {
    const allMarks = await this.getMarks(userId);
    let totalCredits = 0;
    let weighted = 0;
    for (const m of allMarks) {
      const gp = this.scoreToGradePoint(m.score, m.maxScore);
      totalCredits += m.credits;
      weighted += gp * m.credits;
    }
    const cgpa = totalCredits > 0 ? weighted / totalCredits : 0;
    return {
      cgpa: Math.round(cgpa * 100) / 100,
      totalCredits,
    };
  }

  async getAttendance(userId: string, filters?: { month?: string }) {
    const where = [eq(attendanceRecords.userId, userId)];
    if (filters?.month) where.push(eq(attendanceRecords.month, filters.month));

    return await db.select().from(attendanceRecords).where(and(...where)).orderBy(attendanceRecords.subjectId);
  }

  async upsertAttendance(userId: string, input: InsertAttendanceRecord) {
    const [saved] = await db
      .insert(attendanceRecords)
      .values({ ...input, userId })
      .onConflictDoUpdate({
        target: [attendanceRecords.userId, attendanceRecords.subjectId, attendanceRecords.month],
        set: {
          classesAttended: input.classesAttended,
          classesHeld: input.classesHeld,
        },
      })
      .returning();

    return saved;
  }

  async getTimetable(userId: string, filters?: { dayOfWeek?: number }): Promise<TimetableEntry[]> {
    const where = [eq(timetableEntries.userId, userId)];
    if (filters?.dayOfWeek != null) where.push(eq(timetableEntries.dayOfWeek, filters.dayOfWeek));

    const rows = await db
      .select({
        id: timetableEntries.id,
        userId: timetableEntries.userId,
        dayOfWeek: timetableEntries.dayOfWeek,
        subjectId: timetableEntries.subjectId,
        startTime: timetableEntries.startTime,
        endTime: timetableEntries.endTime,
        facultyName: timetableEntries.facultyName,
        location: timetableEntries.location,
        subject: {
          id: subjects.id,
          name: subjects.name,
          code: subjects.code,
        },
      })
      .from(timetableEntries)
      .leftJoin(subjects, eq(timetableEntries.subjectId, subjects.id))
      .where(and(...where))
      .orderBy(timetableEntries.dayOfWeek, timetableEntries.startTime);

    return rows.map(r => ({
      ...r,
      subject: r.subject || undefined
    })) as any;
  }

  async createTimetableEntry(userId: string, input: InsertTimetableEntry): Promise<TimetableEntry> {
    const [created] = await db.insert(timetableEntries).values({ ...input, userId }).returning();
    return created;
  }

  async getTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.dueDate));
  }

  async createTask(userId: string, input: InsertTask): Promise<Task> {
    const [created] = await db.insert(tasks).values({ ...input, userId }).returning();
    return created;
  }

  async updateTask(userId: string, id: number, updates: UpdateTaskRequest): Promise<Task | undefined> {
    const [updated] = await db
      .update(tasks)
      .set(updates)
      .where(and(eq(tasks.userId, userId), eq(tasks.id, id)))
      .returning();

    return updated;
  }

  async getAnnouncements(userId: string): Promise<Announcement[]> {
    return await db
      .select()
      .from(announcements)
      .where(eq(announcements.userId, userId))
      .orderBy(desc(announcements.isPinned), desc(announcements.publishedOn), desc(announcements.id));
  }

  async createAnnouncement(userId: string, input: InsertAnnouncement): Promise<Announcement> {
    const [created] = await db.insert(announcements).values({ ...input, userId }).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
