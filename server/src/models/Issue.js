import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema(
    {
        title:{type:String, required:true, trim:true },
        description:{type: String, default: ''},
        status:{
            type:String,
            enum:['TODO' , 'IN_PROGRESS','DONE'],
            default:'TODO',
        },
        priority:{
            type:String,
            enum:['LOW', 'MEDIUM','HIGH'],
            default:'MEDIUM',
        },
        dueDate:{type: Date},
        project:{type:mongoose.Schema.Types.ObjectId, ref:'Project',requied:true},
        createdBy:{type:mongoose.Schema.Types.ObjectId, ref:'User', required: true},
    },
    {timestamps:true}
);

// Compound index for fast filtered queries
issueSchema.index({project:1, status:1, priority:1});

export default mongoose.model('Issue', issueSchema);