const mongo = require("mongoose");

const Thubmnailschema = new mongo.Schema({
    user_id:{
        type:mongo.Schema.Types.ObjectId,
        require:true
    },
    prompt:{
        type:String,
        require:true
    },
    imageUrl:{
        type:String,
        require:true,
    },
    style:{
        type:String,
        default:"default"
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
}) 

const thumbnail = mongo.model("Thumbnail",Thubmnailschema);

module.exports = thumbnail;