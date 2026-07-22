const mongoose = require("mongoose");
const initdata = require("./data.js");
const Listing = require("../models/listing.js");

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

const initdb = async() => { // initializing db
   await Listing.deleteMany({}); // pehle se jo data hai usko delete kro
   await Listing.insertMany(initdata.data) // initdata is an object and iske andar data ko access krna hai
   console.log("data initialized");
}
initdb();