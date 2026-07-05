const mongo = require("mongoose");
require("dotenv").config();
mongo.connect(process.env.Mongo_DB_Connection_string).then(()=>{
    console.log("database is connected");
}).catch((err)=>{
    console.log("database is not connected ");
})