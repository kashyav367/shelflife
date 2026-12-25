import mongoose from "mongoose"

const itemsSchema = await mongoose.Schema({

    householdId : {
        type: mongoose.Types.ObjectId,
        ref: "households"
    },
    addedBy: {
        type: mongoose.Types.ObjectId,
        ref: "users"
    },
    name: {
        type:String,
        required:true
    },
    category: {
        type: String,
        enum: ['produce', 'dairy', 'meat','pantry','frozen' ]
    },
    quantity:Number,
    expiryDate: Date,
    status: {
        type: String,
        enum: ['fresh', 'expiring-soon', 'expired', 'used', 'wasted']
    }
}, {timestamps: true}) 

const itemModel = mongoose.model("items", itemsSchema)

export default itemModel