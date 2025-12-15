import { Router } from 'express';
import { 
    createSyllabusHandler,
    updateSyllabusHandler, 
    getAllSyllabusByTeacherIdHandler, 
    getSingleSyllabusHandler,
    deleteSyllabusHandler,
    createUnitHandler,
    getAllUnitsBySyllabusIdHandler,
    getSingleUnitHandler,
    updateUnitHandler,
    deleteUnitHandler,
    createTopicHandler,
    createMultipleTopicsHandler,
    getAllTopicsByUnitIdHandler,
    getSingleTopicHandler,
    updateTopicHandler,
    deleteTopicHandler
} from './controller';

const router = Router();

router.post('/syllabus', createSyllabusHandler);
router.get('/syllabus/teacher/:teacherId', getAllSyllabusByTeacherIdHandler);
router.get('/syllabus/:syllabusId', getSingleSyllabusHandler);
router.patch('/syllabus/:syllabusId', updateSyllabusHandler);
router.delete('/syllabus/:syllabusId', deleteSyllabusHandler);

router.post('/unit', createUnitHandler);
router.get('/unit/syllabus/:syllabusId', getAllUnitsBySyllabusIdHandler);
router.get('/unit/:unitId', getSingleUnitHandler);
router.patch('/unit/:unitId', updateUnitHandler);
router.delete('/unit/:unitId', deleteUnitHandler);

router.post('/topic', createTopicHandler);
router.post('/topic/bulk', createMultipleTopicsHandler);
router.get('/topic/unit/:unitId', getAllTopicsByUnitIdHandler);
router.get('/topic/:topicId', getSingleTopicHandler);
router.patch('/topic/:topicId', updateTopicHandler);
router.delete('/topic/:topicId', deleteTopicHandler);

export default router;