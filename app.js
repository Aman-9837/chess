const express = require('express');
const socket = require('socket.io');
const http = require('http');
const path = require('path');
const {Chess}= require('chess.js');

const app = express();

//this compulsary for intializing socket
const server = http.createServer(app);
const io = socket(server);

const chess=new Chess();
let player={};
let currentplayer="w";

app.set("view engine", "ejs"); //this for use ejs
app.use(express.static(path.join(__dirname, 'public'))); //this for use vanilajs and images files

app.get('/', (req, res) => {
    res.render('index',{tittle:"Chess Game"});
});
//socket.io functionality
io.on('connection', (uniquesocket) => {
    console.log('New client connected');

    if(!player.white){
        player.white=uniquesocket.id; //backend me player ko white=id kiya
        uniquesocket.emit('playerRole','w'); //frontend beja
    }else if(!player.black){
        player.black=uniquesocket.id;
        uniquesocket.emit('playerRole','b');
    }
    else{
        uniquesocket.emit('Spectator');
    }

    uniquesocket.on('disconnect', () => {
        if(uniquesocket.id===player.white){
            delete player.white;
        }else if(uniquesocket.id===player.black){
            delete player.black;
        }
        console.log('Client disconnected');
    });

    uniquesocket.on('move', (move) => {
        try{
            if(chess.turn()==="w" && uniquesocket.id!==player.white) return;
            if(chess.turn()==="b" && uniquesocket.id!==player.black) return;

            const result=chess.move(move);
            if(result){
                currentplayer=chess.turn();
                io.emit('move',move);
                io.emit('boardState',chess.fen());
            }
            else{
                uniquesocket.emit('invalidMove',move);
            }
        }
        catch(err){
            console.error('Error processing move:', err);
            uniquesocket.emit('invalidMove',move);
        }
    });
});

server.listen(3000, () => {
    console.log('Server is running on port 3000 through socket.io');
});
