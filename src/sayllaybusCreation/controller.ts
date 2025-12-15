/**
 * Controller Layer for Syllabus API
 * Handles HTTP requests and responses using async handlers
 */

import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { ValidationError } from '../lib/errors';
import { 
    createSyllabusService,
    updateSyllabusService,
    getAllSyllabusByTeacherIdService, 
    getSingleSyllabusService,
    deleteSyllabusService,
    createUnitService,
    getAllUnitsBySyllabusIdService,
    getSingleUnitService,
    updateUnitService,
    deleteUnitService,
    createTopicService,
    createMultipleTopicsService,
    getAllTopicsByUnitIdService,
    getSingleTopicService,
    updateTopicService,
    deleteTopicService
} from './service';


export const createSyllabusHandler = asyncHandler(async (req: Request, res: Response) => {
    const { teacherId, subjectName, className, board, term, academicYear, overview, objectives } = req.body;

    // Validation
    if (!teacherId || !subjectName || !className || !board || !term || !academicYear) {
        throw new ValidationError('Missing required fields: teacherId, subjectName, className, board, term, academicYear');
    }

    const syllabus = await createSyllabusService({
        teacherId,
        subjectName,
        className,
        board,
        term,
        academicYear,
        overview,
        objectives
    });

    res.status(201).json({
        success: true,
        message: 'Syllabus created successfully',
        data: syllabus
    });
});

export const updateSyllabusHandler = asyncHandler(async (req: Request, res: Response) => {
    const { syllabusId } = req.params;
    const updateData = req.body;

    if (!syllabusId) {
        throw new ValidationError('Syllabus ID is required');
    }

    const syllabus = await updateSyllabusService(syllabusId, updateData);

    res.status(200).json({
        success: true,
        message: 'Syllabus updated successfully',
        data: syllabus
    });
});

export const getAllSyllabusByTeacherIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const { teacherId } = req.params;
    const { page, limit, includeUnits, includeTopics } = req.query;

    if (!teacherId) {
        throw new ValidationError('Teacher ID is required');
    }

    const options = {
        ...(page && { page: parseInt(page as string) }),
        ...(limit && { limit: parseInt(limit as string) }),
        ...(includeUnits !== undefined && { includeUnits: includeUnits === 'true' }),
        ...(includeTopics !== undefined && { includeTopics: includeTopics === 'true' })
    };

    const syllabuses = await getAllSyllabusByTeacherIdService(teacherId, options);

    res.status(200).json({
        success: true,
        message: 'Syllabuses retrieved successfully',
        count: syllabuses.length,
        data: syllabuses
    });
});

export const getSingleSyllabusHandler = asyncHandler(async (req: Request, res: Response) => {
    const { syllabusId } = req.params;

    if (!syllabusId) {
        throw new ValidationError('Syllabus ID is required');
    }

    const syllabus = await getSingleSyllabusService(syllabusId);

    res.status(200).json({
        success: true,
        message: 'Syllabus retrieved successfully',
        data: syllabus
    });
});

export const deleteSyllabusHandler = asyncHandler(async (req: Request, res: Response) => {
    const { syllabusId } = req.params;

    if (!syllabusId) {
        throw new ValidationError('Syllabus ID is required');
    }

    const result = await deleteSyllabusService(syllabusId);

    res.status(200).json({
        success: true,
        ...result
    });
});


export const createUnitHandler = asyncHandler(async (req: Request, res: Response) => {
    const { syllabusId, title, description, teachingHours } = req.body;

    if (!syllabusId || !title) {
        throw new ValidationError('Missing required fields: syllabusId, title');
    }

    const unit = await createUnitService({
        syllabusId,
        title,
        description,
        teachingHours
    });

    res.status(201).json({
        success: true,
        message: 'Unit created successfully',
        data: unit
    });
});

export const getAllUnitsBySyllabusIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const { syllabusId } = req.params;

    if (!syllabusId) {
        throw new ValidationError('Syllabus ID is required');
    }

    const units = await getAllUnitsBySyllabusIdService(syllabusId);

    res.status(200).json({
        success: true,
        message: 'Units retrieved successfully',
        count: units.length,
        data: units
    });
});

export const getSingleUnitHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId } = req.params;

    if (!unitId) {
        throw new ValidationError('Unit ID is required');
    }

    const unit = await getSingleUnitService(unitId);

    res.status(200).json({
        success: true,
        message: 'Unit retrieved successfully',
        data: unit
    });
});

export const updateUnitHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId } = req.params;
    const { title, description, teachingHours } = req.body;

    if (!unitId) {
        throw new ValidationError('Unit ID is required');
    }

    const unit = await updateUnitService(unitId, {
        title,
        description,
        teachingHours
    });

    res.status(200).json({
        success: true,
        message: 'Unit updated successfully',
        data: unit
    });
});

export const deleteUnitHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId } = req.params;

    if (!unitId) {
        throw new ValidationError('Unit ID is required');
    }

    const result = await deleteUnitService(unitId);

    res.status(200).json({
        success: true,
        ...result
    });
});


export const createTopicHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId, topicName } = req.body;

    if (!unitId || !topicName) {
        throw new ValidationError('Missing required fields: unitId, topicName');
    }

    const topic = await createTopicService({
        unitId,
        topicName
    });

    res.status(201).json({
        success: true,
        message: 'Topic created successfully',
        data: topic
    });
});

export const createMultipleTopicsHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId, topicNames } = req.body;

    if (!unitId || !topicNames || !Array.isArray(topicNames)) {
        throw new ValidationError('unitId and topicNames (array) are required');
    }

    const topics = await createMultipleTopicsService(unitId, topicNames);

    res.status(201).json({
        success: true,
        message: `${topics.length} topics created successfully`,
        data: topics
    });
});

export const getAllTopicsByUnitIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const { unitId } = req.params;

    if (!unitId) {
        throw new ValidationError('Unit ID is required');
    }

    const topics = await getAllTopicsByUnitIdService(unitId);

    res.status(200).json({
        success: true,
        message: 'Topics retrieved successfully',
        count: topics.length,
        data: topics
    });
});

export const getSingleTopicHandler = asyncHandler(async (req: Request, res: Response) => {
    const { topicId } = req.params;

    if (!topicId) {
        throw new ValidationError('Topic ID is required');
    }

    const topic = await getSingleTopicService(topicId);

    res.status(200).json({
        success: true,
        message: 'Topic retrieved successfully',
        data: topic
    });
});

export const updateTopicHandler = asyncHandler(async (req: Request, res: Response) => {
    const { topicId } = req.params;
    const { topicName } = req.body;

    if (!topicId || !topicName) {
        throw new ValidationError('Topic ID and topicName are required');
    }

    const topic = await updateTopicService(topicId, topicName);

    res.status(200).json({
        success: true,
        message: 'Topic updated successfully',
        data: topic
    });
});

export const deleteTopicHandler = asyncHandler(async (req: Request, res: Response) => {
    const { topicId } = req.params;

    if (!topicId) {
        throw new ValidationError('Topic ID is required');
    }

    const result = await deleteTopicService(topicId);

    res.status(200).json({
        success: true,
        ...result
    });
});