import {z} from 'zod';
import Project from '../models/Project.js';
import Issue from '../models/Issue.js';

const projectSchema = z.object({
    name: z.string().min(2,'Project name must be at least 2 characters'),
    description: z.string().optional(),
});

export const getProjects = async(req, res , next ) =>{
    try{
        const projects = await Project.find({owner: req.user._id}).sort({createdAt: -1});
        res.json({projects});
    } catch (error){
        next(error);
    }
};

export const createProject = async(req, res , next)=>{
    try{
        const parsed = projectSchema.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({message:parsed.error.issues[0].message})
        }

        const project = await Project.create({
            ...parsed.data,
            owner:req.user_id || req.user.id,

        });
        res.status(201).json({project});

    }catch(error){
        next(error);
    }
};

export const updateProject = async (req, res, next)=>{
    try{
        const parsed = projectSchema.partial().safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({message: parsed.error.issues[0].message});
        }

        const project= await Project.findOneAndUpdate(
            {_id: req.params.id, owner: req.user._id},
            parsed.data,
            {new: true, runValidators: true}  
        );
        if(!project){
            return res.status(404).json({message: 'Project not found'});
        }
        res.json({project});


    }catch(error){
        next(error);
    }
};


export const deleteProject = async(req,res,next)=>{
    try{
        const project = await Project.findOneAndDelete({
            _id : req.params.id,
            owner:req.user._id, 
        });
        if(!project){
            return res.status(404).json({message: 'Project not found'});
        };

        await Issue.deleteMany({project: project._id});
        res.json({message: 'Project and its issues deleted'});

    }catch(error){
        next(error);
    }
};