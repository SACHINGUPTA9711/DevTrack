import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {z} from 'zod';
import User from '../models/User.js';

const registerSchema = z.object({
    name: z.string().min(2,'Name must at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object ({
    email:z.string().email('Invalid email address'),
    password:z.string().min(1, 'Password is required'),
});

const generateToken = (id) =>
    jwt.sign({id}, process.env.JWT_SECRET,{expiresIn: process.env.JWT_EXPIRES_IN || '7d'});

export const register = async(req, res) =>{
    try{
        const parsed = registerSchema.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({message: parsed.error.issues[0].message});
        }

        const{name, email, password }= parsed.data;
        const existingUser = await User.findOne({email:email});
        if(existingUser){
            return res.status(409).json({message:'Email already registered'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password: hashedPassword});

        res.status(201).json({
            token: generateToken(user._id),
            user:{id: user._id, name:user.name, email:user.email },
        });
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

export const login = async(req, res)=>{
    try{
        const parsed = loginSchema.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({message: parsed.error.issues[0].message});
        }

        const{email, password}= parsed.data;
        const user = await User.findOne({email}).select('+password');
        if(!user || !(await bcrypt.compare(password, user.password))){
            return res.status(401).json({message: 'Invalid email or password'});
        }

        res.json({
            token: generateToken(user._id),
            user: {id: user._id, name:user.name, email: user.email},
        });

    }catch(error){
        res.status(500).json({message: error.message })
    }

};

//Returns information about the currently authenticated user.
export const getMe = async(req, res) => {
    res.json({
        user:{ id: req.user._id, name: req.user.name, email:req.user.email },
    });
};