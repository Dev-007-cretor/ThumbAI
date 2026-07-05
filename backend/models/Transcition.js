const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({
  user_id:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  type:{
    type: String,
    enum:["credit_purchase","thumbnail_generation","admin_adjustment"],
    required:true
  },

  amount:{
    type:Number,
    required:true
  },

  description:{
    type:String
  }

},{timestamps:true});

module.exports = mongoose.model("Transaction",TransactionSchema);