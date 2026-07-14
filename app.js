const express = require('express');

const app = express();
const PORT = 3000;
const path = require("path")


app.use('/static',express.static('static'))

app.listen(PORT, (error) =>{
    if(!error)
        console.log("Server is Successfully Running, and App is listening on port " + PORT);
    else 
        console.log("Error occurred, server can't start", error);
    }
);

app.get("/",(req,res)=>{
    const options = {
        root: path.join(__dirname, 'static')
    }
    res.status(200);
    res.sendFile("index.html",options);
})
