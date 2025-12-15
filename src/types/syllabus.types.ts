/**
 * TypeScript types and interfaces for Syllabus domain
 */

export interface CreateSyllabusInput {
    teacherId: string;
    subjectName: string;
    className: string;
    board: string;
    term: string;
    academicYear: string;
    overview?: string;
    objectives?: string;
}

export interface UpdateSyllabusInput {
    subjectName?: string;
    className?: string;
    board?: string;
    term?: string;
    academicYear?: string;
    overview?: string;
    objectives?: string;
}

export interface CreateUnitInput {
    syllabusId: string;
    title: string;
    description?: string;
    teachingHours?: number;
}

export interface UpdateUnitInput {
    title?: string;
    description?: string;
    teachingHours?: number;
}

export interface CreateTopicInput {
    unitId: string;
    topicName: string;
}

export interface PaginationOptions {
    page?: number;
    limit?: number;
}

export interface SyllabusQueryOptions extends PaginationOptions {
    includeUnits?: boolean;
    includeTopics?: boolean;
}
