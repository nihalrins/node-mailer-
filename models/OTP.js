import mongoose from  'mongoose';
 const otpSchema=new mongoose.Schema({
     email:{
        type:String,
        required:true
     },
     otp:{
         type:String,
         required:true
     },
     expireAt:{
        type:Date,
        required:true
     },
     verified:{
        type:Boolean,
        default:false


     }
 })

 const OTP=mongoose.model('OOTP',Schema);
 export default OTP;