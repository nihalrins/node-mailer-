import  express from 'express'
import mongoose from'mongoose';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';


import conectDB from './config/db.js';
import OTP from './model/OTP.js';


dotenv.config();
const app=express();


app.use(express.json());
app.use(express.static('public'));


connectDB();


const transporter=nodemailer.createTransport({
    service:'gmail',
    auth:{
         user:process.env.EMAIL_USER,
         pass:process.env.EMAIL_pass

    }
});

app.post('/send-otp', async(req,res)=>{
    try{
         const{emial}=req.body;
         if(!email){
            return res.status(400).json({
                message:"Email is required"
            })
         }

    

         const otp=Math.floor(100000+Math.random()*900000).toString();


         await OTP.delteMany({email});

         await OTP.create({
            email,
            otp,expiresAt:new Date(Date.now()+5*60*1000)
         });

         await transporter.sendMail({
            from:process.env.EMAIL_USER,
            to:email,
          subject:"your OTP verifivation code",
           html:`<h2>Email verification<h2>
           <p> Yopur  OTP is:<p/>
           <h1`
         })