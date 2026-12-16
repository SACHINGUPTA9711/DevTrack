import express from 'express';
import {protect} from '../middleware/authMiddleware.js';
import {updateIssue, deleteIssue, getDashBoardStats } from '../controllers/issueController.js';


const router = express.Router();

router.use(protect);

router.get('/stats', getDashBoardStats);
router.route('/:issueId').patch(updateIssue).delete(deleteIssue);


export default router;