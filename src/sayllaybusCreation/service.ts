import { prisma } from '../lib/prisma';
import { NotFoundError, DuplicateError, ValidationError } from '../lib/errors';
import type { 
    CreateSyllabusInput, 
    UpdateSyllabusInput, 
    CreateUnitInput, 
    UpdateUnitInput,
    CreateTopicInput,
    SyllabusQueryOptions 
} from '../types/syllabus.types';

const checkDuplicateSyllabus = async (
    data: CreateSyllabusInput,
    excludeId?: string
): Promise<boolean> => {
    const existing = await prisma.syllabus.findFirst({
        where: {
            teacherId: data.teacherId,
            subjectName: data.subjectName,
            className: data.className,
            board: data.board,
            term: data.term,
            academicYear: data.academicYear,
            ...(excludeId && { id: { not: excludeId } })
        }
    });
    return existing !== null;
};


export const createSyllabusService = async (input: CreateSyllabusInput) => {
    // Check for duplicate
    const isDuplicate = await checkDuplicateSyllabus(input);
    if (isDuplicate) {
        throw new DuplicateError(
            'Syllabus',
            `${input.subjectName} for ${input.className} (${input.term}, ${input.academicYear})`
        );
    }

    const syllabus = await prisma.syllabus.create({
        data: {
            ...input,
            overview: input.overview ?? null,
            objectives: input.objectives ?? null
        }
    });

    return syllabus;
};


export const updateSyllabusService = async (
    syllabusId: string,
    updateData: UpdateSyllabusInput
) => {
    // Validate input
    if (Object.keys(updateData).length === 0) {
        throw new ValidationError('No data provided for update');
    }

    // Check if syllabus exists
    const existing = await prisma.syllabus.findUnique({
        where: { id: syllabusId },
        select: { teacherId: true, subjectName: true, className: true, board: true, term: true, academicYear: true }
    });

    if (!existing) {
        throw new NotFoundError('Syllabus', syllabusId);
    }

    // Check for duplicate if key fields are being updated
    const hasKeyFieldUpdate = ['subjectName', 'className', 'board', 'term', 'academicYear'].some(
        key => key in updateData
    );

    if (hasKeyFieldUpdate) {
        const mergedData: CreateSyllabusInput = {
            teacherId: existing.teacherId,
            subjectName: updateData.subjectName ?? existing.subjectName,
            className: updateData.className ?? existing.className,
            board: updateData.board ?? existing.board,
            term: updateData.term ?? existing.term,
            academicYear: updateData.academicYear ?? existing.academicYear
        };

        const isDuplicate = await checkDuplicateSyllabus(mergedData, syllabusId);
        if (isDuplicate) {
            throw new DuplicateError('Syllabus', 'these parameters');
        }
    }

    const syllabus = await prisma.syllabus.update({
        where: { id: syllabusId },
        data: updateData
    });

    return syllabus;
};


export const getAllSyllabusByTeacherIdService = async (
    teacherId: string,
    options: SyllabusQueryOptions = {}
) => {
    const { includeUnits = true, includeTopics = true, page, limit } = options;

    const syllabuses = await prisma.syllabus.findMany({
        where: { teacherId },
        include: {
            units: includeUnits ? {
                include: {
                    topics: includeTopics
                }
            } : false
        },
        orderBy: { createdAt: 'desc' },
        ...(page && limit && {
            skip: (page - 1) * limit,
            take: limit
        })
    });

    return syllabuses;
};


export const getSingleSyllabusService = async (syllabusId: string) => {
    const syllabus = await prisma.syllabus.findUnique({
        where: { id: syllabusId },
        include: {
            units: {
                include: {
                    topics: true
                }
            }
        }
    });

    if (!syllabus) {
        throw new NotFoundError('Syllabus', syllabusId);
    }

    return syllabus;
};


export const deleteSyllabusService = async (syllabusId: string) => {
    // Check if exists
    const existing = await prisma.syllabus.findUnique({
        where: { id: syllabusId },
        select: { id: true }
    });

    if (!existing) {
        throw new NotFoundError('Syllabus', syllabusId);
    }

    await prisma.syllabus.delete({
        where: { id: syllabusId }
    });

    return { message: 'Syllabus deleted successfully' };
};


export const createUnitService = async (input: CreateUnitInput) => {
    // Verify syllabus exists
    const syllabusExists = await prisma.syllabus.findUnique({
        where: { id: input.syllabusId },
        select: { id: true }
    });

    if (!syllabusExists) {
        throw new NotFoundError('Syllabus', input.syllabusId);
    }

    const unit = await prisma.unit.create({
        data: {
            syllabusId: input.syllabusId,
            title: input.title,
            description: input.description ?? null,
            teachingHours: input.teachingHours ?? null
        },
        include: {
            topics: true
        }
    });

    return unit;
};


export const getAllUnitsBySyllabusIdService = async (syllabusId: string) => {
    // Verify syllabus exists
    const syllabusExists = await prisma.syllabus.findUnique({
        where: { id: syllabusId },
        select: { id: true }
    });

    if (!syllabusExists) {
        throw new NotFoundError('Syllabus', syllabusId);
    }

    const units = await prisma.unit.findMany({
        where: { syllabusId },
        include: {
            topics: true
        },
        orderBy: {
            id: 'asc'
        }
    });

    return units;
};


export const getSingleUnitService = async (unitId: string) => {
    const unit = await prisma.unit.findUnique({
        where: { id: unitId },
        include: {
            topics: true,
            syllabus: {
                select: {
                    id: true,
                    subjectName: true,
                    className: true
                }
            }
        }
    });

    if (!unit) {
        throw new NotFoundError('Unit', unitId);
    }

    return unit;
};


export const updateUnitService = async (
    unitId: string,
    updateData: UpdateUnitInput
) => {
    // Validate input
    if (Object.keys(updateData).length === 0) {
        throw new ValidationError('No data provided for update');
    }

    // Check if exists
    const existing = await prisma.unit.findUnique({
        where: { id: unitId },
        select: { id: true }
    });

    if (!existing) {
        throw new NotFoundError('Unit', unitId);
    }

    const unit = await prisma.unit.update({
        where: { id: unitId },
        data: updateData,
        include: {
            topics: true
        }
    });

    return unit;
};


export const deleteUnitService = async (unitId: string) => {
    // Check if exists
    const existing = await prisma.unit.findUnique({
        where: { id: unitId },
        select: { id: true }
    });

    if (!existing) {
        throw new NotFoundError('Unit', unitId);
    }

    await prisma.unit.delete({
        where: { id: unitId }
    });

    return { message: 'Unit deleted successfully' };
};


export const createTopicService = async (input: CreateTopicInput) => {
    if (!input.topicName || input.topicName.trim().length === 0) {
        throw new ValidationError('Topic name cannot be empty');
    }

    // Verify unit exists
    const unitExists = await prisma.unit.findUnique({
        where: { id: input.unitId },
        select: { id: true }
    });

    if (!unitExists) {
        throw new NotFoundError('Unit', input.unitId);
    }

    const topic = await prisma.topic.create({
        data: {
            unitId: input.unitId,
            topicName: input.topicName.trim()
        }
    });

    return topic;
};


export const createMultipleTopicsService = async (
    unitId: string,
    topicNames: string[]
) => {
    // Verify unit exists
    const unitExists = await prisma.unit.findUnique({
        where: { id: unitId },
        select: { id: true }
    });

    if (!unitExists) {
        throw new NotFoundError('Unit', unitId);
    }

    // Filter and trim topic names
    const validTopics = topicNames
        .map(name => name.trim())
        .filter(name => name.length > 0);

    if (validTopics.length === 0) {
        throw new ValidationError('At least one valid topic name is required');
    }

    // Use transaction for bulk insert
    const topics = await prisma.$transaction(
        validTopics.map(topicName =>
            prisma.topic.create({
                data: {
                    unitId,
                    topicName
                }
            })
        )
    );

    return topics;
};


export const getAllTopicsByUnitIdService = async (unitId: string) => {
    // Verify unit exists
    const unitExists = await prisma.unit.findUnique({
        where: { id: unitId },
        select: { id: true }
    });

    if (!unitExists) {
        throw new NotFoundError('Unit', unitId);
    }

    const topics = await prisma.topic.findMany({
        where: { unitId },
        orderBy: {
            id: 'asc'
        }
    });

    return topics;
};


export const getSingleTopicService = async (topicId: string) => {
    const topic = await prisma.topic.findUnique({
        where: { id: topicId },
        include: {
            unit: {
                select: {
                    id: true,
                    title: true,
                    syllabusId: true
                }
            }
        }
    });

    if (!topic) {
        throw new NotFoundError('Topic', topicId);
    }

    return topic;
};


export const updateTopicService = async (topicId: string, topicName: string) => {
    if (!topicName || topicName.trim().length === 0) {
        throw new ValidationError('Topic name cannot be empty');
    }

    // Check if exists
    const existing = await prisma.topic.findUnique({
        where: { id: topicId },
        select: { id: true }
    });

    if (!existing) {
        throw new NotFoundError('Topic', topicId);
    }

    const topic = await prisma.topic.update({
        where: { id: topicId },
        data: { topicName: topicName.trim() }
    });

    return topic;
};


export const deleteTopicService = async (topicId: string) => {
    // Check if exists
    const existing = await prisma.topic.findUnique({
        where: { id: topicId },
        select: { id: true }
    });

    if (!existing) {
        throw new NotFoundError('Topic', topicId);
    }

    await prisma.topic.delete({
        where: { id: topicId }
    });

    return { message: 'Topic deleted successfully' };
};


// model Syllabus {
//   id           String    @id @default(cuid())
//   teacherId    String     // comes from POST request

//   // School fields
//   subjectName  String
//   className    String       // Example: "Class 6", "Class 10"
//   board        String       // CBSE / ICSE / STATE / IB
//   term         String       // Term 1 / Term 2 / Annual
//   academicYear String

//   overview     String?
//   objectives   String?

//   createdAt    DateTime @default(now())
//   updatedAt    DateTime @updatedAt

//   // Relations
//   units        Unit[]
// }

// model Unit {
//   id            String   @id @default(cuid())
//   syllabusId    String

//   title         String
//   description   String?
//   teachingHours Int?

//   // Relations
//   syllabus      Syllabus @relation(fields: [syllabusId], references: [id])
//   topics        Topic[]
// }

// model Topic {
//   id        String   @id @default(cuid())
//   unitId    String

//   topicName String

//   // Relations
//   unit      Unit @relation(fields: [unitId], references: [id])
// }