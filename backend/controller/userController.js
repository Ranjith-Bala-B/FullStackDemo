const User = require("../models/user")
const bcrypt= require("bcrypt")

const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body

        //if(!name || !email || !password || !age){
        //    return res.status(400).json({
        //        success: false,
        //        message: "all fields are required"
        //    })
        //}

        const existinguser = await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success: false,
                message: "user already exists",
                data: email
            })
        }

        const hashedpassword= await bcrypt.hash(password,10)
        const data = new User({
            name,
            email,
            password: hashedpassword,
            age
        })

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){

        if(error.message==="Validation error"){
            return res.status(409).json({
                success: false,
                message: "Validation Error"
            })
        }

        if(error.code===11000){
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            })
        }

        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}

const loginUser = async(req,res) => {
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email})
        const validpassword= await bcrypt.compare(password,user.password)
    if(!user){
        return res.status(400).json({
            success: false,
            message: "no user id found"
        })
    }
    if(!validpassword){
        return res.status(400).json({
            success: false,
            message: "password is wrong"
        })
    }

    res.status(200).json({
        success: true,
        message: "login success",
        user: {
            id: user._id,
            name: user.name,
            password: user.password,
            email: user.email,
            age: user.age
        }
    })
    } catch(error){
        res.status(500).json({
            success:false,
            message: error
        })
    }
}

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

module.exports = {registerUser, loginUser, getusers}