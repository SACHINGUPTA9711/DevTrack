import {z} from 'zod';
import Issue from '../models/Issue.js';
import Project from '../models/Project.js'

const createIssueSchema = z.object({
    title:z.string().min(2, 'Title must be at least 2 characters'),
    description:z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM' , 'HIGH']).optional(),
    // dueDate: z.string().optional(),
    dueDate: z.iso.datetime().optional()
});

const updateIssueSchema = createIssueSchema.partial();

export const getIssuesByProject = async(req, res, next) =>{
    try{
        const {projectId}= req.params;
        const {status, priority, search, page = 1, limit=10} = req.query;

        const project = await Project.findOne({ _id:projectId, owner:req.user._id});
        if(!project){
            return res.status(404).json({message:'Project not found'});
        }

        const filter = {project: projectId};
        if(status) filter.status = status;
        if(priority) filter.priority = priority;
        if(search) filter.title ={$regex: search,$options: 'i'};
        const skip = (Number(page) - 1) * Number(limit);

        const [issues, total] = await Promise.all([
            Issue.find(filter).sort({createdAt:-1}).skip(skip).limit(Number(limit)),
            Issue.countDocuments(filter),
        ]);

        res.json({
            issues,
            pagination : {
                total,
                page: Number(page),
                pages: Math.ceil(total/Number(limit)),
            }
        });

    }catch(error){
        next(error);
    }
};


export const createIssue = async(req, res, next) =>{
    try{
        const {projectId} = req.params;
        const project = await Project.findOne({
            _id: projectId, owner:req.user._id
        });
        if(!project){
            return res.status(404).json({message: 'Project not found'});
        }

        const parsed = createIssueSchema.safeParse(req.body);

        if(!parsed.success){
            return res.status(400).json({
                message: parsed.error.issues[0].message
            });
        }


        const issue = await Issue.create({
            ...parsed.data,
            project: projectId,
            createdBy: req.user._id, 
        });

        res.status(201).json({
            issue
        });



    }catch(error){
        next(error);
    };
};


export const updateIssue = async(req, res, next)=>{
    try{
        const parsed = updateIssueSchema.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({message:parsed.error.issues[0].message});

        }

        const issue = await Issue.findOneAndUpdate(
            {_id: req.params.issueId, createdBy:req.user._id},
            parsed.data,
            {new:true, runValidators:true}
        );
        if(!issue){
            return res.status(404).json({message: 'Issue not found'});
        }

        res.json({issue});

    }catch(error){
        next(error);
    }
};


export const deleteIssue = async(req, res, next) =>{
    try{
        const issue = await Issue.findOneAndDelete({
            _id: req.params.issueId,
            createdBy: req.user._id
        });

        if(!issue){
            return res.status(404).json({message:'Issue not found'});
        }

        res.json({message:'Issue deleted'});
    }catch(error){
        next(error)
    }
};

export const getDashBoardStats = async(req, res, next)=>{
    try{
        const userId = req.user._id;
        const [totalProjects, totalIssues, todo, inProgress ,done , highPriority]= await Promise.all([
            Project.countDocuments({owner: userId}),
            Issue.countDocuments({createdBy:userId}),
            Issue.countDocuments({createdBy:userId, status: 'TODO'}),
            Issue.countDocuments({createdBy:userId, status:'IN_PROGRESS'}),
            Issue.countDocuments({createdBy:userId, status:'DONE'}),
            Issue.countDocuments({createdBy:userId, priority: 'HIGH'}),
        ]);

        res.json({
            totalProjects,
            totalIssues,
            byStatus: { TODO: todo, IN_PROGRESS: inProgress, DONE:done},
            highPriority,
        });
    }catch(error){
        next(error);
    }


};



