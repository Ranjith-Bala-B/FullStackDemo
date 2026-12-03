const User = require("../models/user")

const getusers=async(req,res)=>{
    try{
        const users=await User.find().select("-password")
        res.status(200).json({
            success: true,
            message: "Data Fetched",
            data: users
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message: error.message
        })
    }
}

const getuserbyid=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id).select("-password")
            res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: user
        });
    }catch(error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports={getusers, getuserbyid}