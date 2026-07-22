const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js")
const listingschema = new Schema({
    title:String,
    description:String,
    image: {
        filename: {
            type: String,
            default: "listingimage",
        },
        url :{
            type: String,
            set : (v) => v === "" ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YmVhY2h8ZW58MHx8MHx8fDA%3D" :v,
            default: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YmVhY2h8ZW58MHx8MHx8fDA%3D"
    },
        },
        
    price:Number,
    location:String,
    country:String,
    reviews:[{
        type: Schema.Types.ObjectId,
        ref: "Review"
    }]
})

listingschema.post("findOneAndDelete" , async(listing) =>{
    if(listing) {
        await Review.deleteMany({reviews: {$in : Listing.reviews}});
    }
    
});


const Listing = mongoose.model("Listing",listingschema);
module.exports =Listing;