import express from 'express';
import {protect} from '../middleware/authMiddleware.js';
import {getProjects,createProject,updateProject,deleteProject} from '../controllers/projectController.js';
import {getIssuesByProject, createIssue} from '../controllers/issueController.js';


const router = express.Router();

router.use(protect);

router.route('/').get(getProjects).post(createProject);
router.route('/:id').patch(updateProject).delete(deleteProject);


router.route('/:projectId/issues').get(getIssuesByProject).post(createIssue);

export default router;
