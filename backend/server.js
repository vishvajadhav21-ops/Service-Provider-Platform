// importing express
const express = require('express');
const dotenv = require('dotenv');
dotenv.config();


const userRoutes = require('./routes/userRoutes.js')
const bookingRoutes = require('./routes/bookingRoutes.js')
const serviceRoutes = require('./routes/serviceRoutes.js')
const authRoutes = require('./routes/authRoutes.js')

const mongoose = require('mongoose');
const cors = require("cors");

// express app
const app = express();
app.use(cors()); 
app.use(express.json());

// middlewares
app.use( (req , res , next) =>{
    console.log(req.path , req.method)
    next()
    
})
      
// user 
app.use('/api/users' , userRoutes)
//booking
app.use('/api/bookings' , bookingRoutes)
//service
app.use('/api/services' , serviceRoutes)
//authenticatation
app.use('/api/auth' , authRoutes)

// database connection
const connectDB = require('./databaseConnection.js');
connectDB();

// routes
app.get( '/' , (req ,res)=>{
    res.json({
        Message : "server is running"
    })
})



//Port Num
const Port = process.env.PORT;

// listen from request
app.listen(Port , () =>{
    console.log(`server is run on http://localhost:${Port}`);
    
})