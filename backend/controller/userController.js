const User = require("../models/user")

const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body

        const existinguser=await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            
        }

        const data = new User({
            name,
            email,
            password,
            age
        })

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}

module.exports = {registerUser}