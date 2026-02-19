// importing express
const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const userRoutes = require('./routes/userRoutes.js')
const bookingRoutes = require('./routes/bookingRoutes.js')
const serviceRoutes = require('./routes/serviceRoutes.js')
const authRoutes = require('./routes/authRoutes.js')

const mongoose = require('mongoose');

// express app
const app = express();

app.use(express.json());

// middlewares
app.use( (req , res , next) =>{
    console.log(req.path , req.method)
    next()
    
})
      
// user 
app.use('/api/user' , userRoutes)
//booking
app.use('/api/booking' , bookingRoutes)
//service
app.use('/api/service' , serviceRoutes)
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