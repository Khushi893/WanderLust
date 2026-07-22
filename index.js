const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const port = 8080;
const path = require("path");
const ejsMate = require("ejs-mate")
const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsyn.js");
const {listingschema,reviewschema} = require("./schema.js");
const Review = require("./models/review.js");


const methodOverride = require("method-override");
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"))
app.use(express.urlencoded({extended: true}))
app.use(methodOverride("_method"))
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
main()
    .then(()=>{
        console.log("connected to db")
    })
    .catch((err) => {
        console.log(err);
    })


async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderLust');
}



app.get("/testlistings", async(req,res)=>{
    let samaplelisting = new Listing({
        title:"my villa",
        description: "By the Beach",
        price:1200,
        location:"Calungate,goa",
        country:"India",
    });

    await samaplelisting.save();
    console.log("sample was saved");
    res.send("successful");
});

const validatelisting = (req,res,next)=>{
    let {error} = listingschema.validate(req.body);
        if(error){
            throw new ExpressError(400, result.error);
        }
     next();
}
const validatereview =(req,res,next)=>{
    let {error} = reviewschema.validate(req.body);
        if(error){
            throw new ExpressError(400, result.error);
        }
    next();
}

app.get("/listings", async(req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings});
})

// new route .. get -> form -> submit -> post

app.get("/listings/new",(req,res)=>{
    res.render("listings/new.ejs")
})

// show route
app.get("/listings/:id", async(req,res)=>{
    let {id} = req.params
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs",{listing});
})

// create route - to add the data of new listing submitted by user
app.post("/listings",validatelisting, async(req,res,next)=>{
    try{
        const newlisting = new Listing(req.body.listing);
        await newlisting.save();
        res.redirect("/listings");
    }catch (err){
        next(err);
    }


})
//edit route
app.get("/listings/:id/edit",async (req,res)=>{
    let {id} = req.params
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs" , {listing})
})

// update route
app.put("/listings/:id",async(req,res)=>{
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id,{...req.body.listing});
     res.redirect(`/listings/${id}`)
})

// delete route
app.delete("/listings/:id",async (req,res)=>{
    let {id} = req.params;
     let deleted = await Listing.findByIdAndDelete(id);
     console.log(deleted);
     res.redirect("/listings");
})

// review-post
app.post("/listings/:id/reviews", validatereview,wrapAsync(async(req,res)=>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    console.log("new review saved");
    res.redirect(`/listings/${listing._id}`);
}));


//delete-review
app.delete("/listings/:id/reviews/:reviewId",wrapAsync(async(req,res) =>{
    let {id,reviewId} = req.params;
    await Listing.findByIdAndUpdate(id, {
    $pull: { reviews: reviewId }
    });
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);
}))

app.listen(port , ()=>{
    console.log("listening to server")
})

app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page not found!"));
});

app.use((err, req, res, next)=>{
    let {statusCode = 500,message="Something went wrong"} = err;
    res.status(statusCode).render("listings/Error.ejs",{message})
    // res.status(statusCode).send(message);
});

